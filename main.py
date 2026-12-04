"""
Taluka Trauma Readiness - backend
Stakeholder : District Emergency & Trauma Care Coordinator
Model       : Tuned Random Forest (22 columns) + optional threshold rules for class 1 and class 4
Run locally : python -m uvicorn main:app --reload     (then open http://127.0.0.1:8000)
"""
from datetime import datetime
from pathlib import Path
from typing import Literal
from zoneinfo import ZoneInfo

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from db import db

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"
IST = ZoneInfo("Asia/Kolkata")

# Set to False to use the plain tuned model (no class 1 / class 4 threshold rules)
USE_THRESHOLDS = True

# ---- Load the model files once, when the server starts ----
model = joblib.load(MODEL_DIR / "random_forest_tuned.pkl")
thresholds = joblib.load(MODEL_DIR / "thresholds.pkl")            # {"class1": x, "class4": y}
feature_columns = joblib.load(MODEL_DIR / "feature_columns.pkl")  # the 22 column names, in training order

WEATHER_GROUPS = ["Clear", "Cloudy", "Fog_Haze", "Other", "Rain", "Snow_Ice", "Storm", "Unknown"]

# database column  ->  model column
NUM_MAP = {
    "start_lat": "num__Start_Lat",
    "start_lng": "num__Start_Lng",
    "traffic_signal": "num__Traffic_Signal",
    "crossing": "num__Crossing",
    "junction": "num__Junction",
    "stop_sign": "num__Stop",
    "temperature_f": "num__Temperature(F)",
    "pressure_in": "num__Pressure(in)",
    "humidity_pct": "num__Humidity(%)",
    "wind_speed_mph": "num__Wind_Speed(mph)",
    "visibility_mi": "num__Visibility(mi)",
}
TIME_COLUMNS = ["num__Hour", "num__Day_of_Week", "num__Month"]
FEATURE_FIELDS = list(NUM_MAP) + ["weather_group"]
PROFILE_FIELDS = ["name", "district", "ambulances", "trauma_beds", "nearest_trauma_centre"]

# Stop early, with a clear message, if the model files are not the new 22-column version
_expected = set(NUM_MAP.values()) | set(TIME_COLUMNS) | {f"cat__Weather_Group_{w}" for w in WEATHER_GROUPS}
if set(feature_columns) != _expected:
    raise RuntimeError(
        "feature_columns.pkl does not match the 22-column model. "
        f"Missing: {sorted(_expected - set(feature_columns))}  Extra: {sorted(set(feature_columns) - _expected)}. "
        "Re-save random_forest_tuned.pkl, thresholds.pkl and feature_columns.pkl from the retrained notebook."
    )

SEVERITY_LABELS = {1: "Minor", 2: "Moderate", 3: "Serious", 4: "Most severe"}
ACTIONS = {
    1: "Routine monitoring. Standard ambulance coverage is enough.",
    2: "Keep the nearest primary health centre on alert and check ambulance availability.",
    3: "Place ambulances on standby and inform the nearest hospital.",
    4: "Activate the trauma centre, deploy ambulances now and alert the nearest higher-level facility.",
}

app = FastAPI(title="Taluka Trauma Readiness API", version="2.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


class TalukaIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    district: str = Field(..., min_length=1, max_length=100)
    ambulances: int = Field(0, ge=0)
    trauma_beds: int = Field(0, ge=0)
    nearest_trauma_centre: str = Field("", max_length=150)
    start_lat: float = Field(..., ge=-90, le=90)
    start_lng: float = Field(..., ge=-180, le=180)
    traffic_signal: int = Field(0, ge=0, le=1)
    crossing: int = Field(0, ge=0, le=1)
    junction: int = Field(0, ge=0, le=1)
    stop_sign: int = Field(0, ge=0, le=1)
    temperature_f: float = Field(..., ge=-60, le=140)
    pressure_in: float = Field(..., gt=0, le=40)
    humidity_pct: float = Field(..., ge=0, le=100)
    wind_speed_mph: float = Field(..., ge=0, le=200)
    visibility_mi: float = Field(..., ge=0, le=100)
    weather_group: Literal["Clear", "Cloudy", "Fog_Haze", "Other", "Rain", "Snow_Ice", "Storm", "Unknown"]


# ---------------- helpers ----------------
def fetch_taluka(cur, taluka_id: int):
    cur.execute(
        "SELECT t.*, f.* FROM talukas t JOIN taluka_features f ON f.taluka_id = t.taluka_id "
        "WHERE t.taluka_id = %s",
        (taluka_id,),
    )
    row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Taluka not found.")
    return row


def build_model_row(taluka: dict, now: datetime) -> pd.DataFrame:
    """Stored values + current time  ->  one row with the 22 columns the model was trained on."""
    values = {model_col: float(taluka[db_col]) for db_col, model_col in NUM_MAP.items()}
    values["num__Hour"] = float(now.hour)
    values["num__Day_of_Week"] = float(now.weekday())   # Monday = 0 (same as pandas dayofweek)
    values["num__Month"] = float(now.month)
    values[f"cat__Weather_Group_{taluka['weather_group']}"] = 1.0
    return pd.DataFrame([values]).reindex(columns=feature_columns, fill_value=0)


def predict_severity(row: pd.DataFrame):
    proba = model.predict_proba(row)[0]
    classes = [int(c) for c in model.classes_]
    prediction = classes[int(np.argmax(proba))]
    if USE_THRESHOLDS:  # same logic as the notebook
        if proba[0] >= thresholds["class1"]:
            prediction = 1
        if proba[3] >= thresholds["class4"]:
            prediction = 4
    return int(prediction), dict(zip(classes, [float(p) for p in proba]))


# ---------------- API ----------------
@app.get("/api/health")
def health():
    with db() as cur:
        cur.execute("SELECT 1 AS ok")
    return {"status": "ok", "n_features": len(feature_columns), "use_thresholds": USE_THRESHOLDS}


@app.get("/api/talukas")
def list_talukas():
    with db() as cur:
        cur.execute(
            """SELECT t.taluka_id, t.name, t.district, t.ambulances, t.trauma_beds,
                      f.start_lat, f.start_lng, f.weather_group, f.updated_at,
                      (SELECT r.severity FROM analysis_results r
                        WHERE r.taluka_id = t.taluka_id ORDER BY r.result_id DESC LIMIT 1) AS last_severity
               FROM talukas t LEFT JOIN taluka_features f ON f.taluka_id = t.taluka_id
               ORDER BY t.name"""
        )
        return cur.fetchall()


@app.get("/api/talukas/{taluka_id}")
def get_taluka(taluka_id: int):
    with db() as cur:
        return fetch_taluka(cur, taluka_id)


@app.post("/api/talukas", status_code=201)
def create_taluka(data: TalukaIn):
    d = data.model_dump()
    with db() as cur:
        cur.execute(
            "INSERT INTO talukas (name, district, ambulances, trauma_beds, nearest_trauma_centre) "
            "VALUES (%s, %s, %s, %s, %s)",
            [d[k] for k in PROFILE_FIELDS],
        )
        new_id = cur.lastrowid
        cols = ", ".join(FEATURE_FIELDS)
        marks = ", ".join(["%s"] * (len(FEATURE_FIELDS) + 1))
        cur.execute(
            f"INSERT INTO taluka_features (taluka_id, {cols}) VALUES ({marks})",
            [new_id] + [d[k] for k in FEATURE_FIELDS],
        )
    return {"taluka_id": new_id}


@app.put("/api/talukas/{taluka_id}")
def update_taluka(taluka_id: int, data: TalukaIn):
    d = data.model_dump()
    with db() as cur:
        fetch_taluka(cur, taluka_id)  # 404 if it does not exist
        sets = ", ".join(f"{k} = %s" for k in PROFILE_FIELDS)
        cur.execute(f"UPDATE talukas SET {sets} WHERE taluka_id = %s", [d[k] for k in PROFILE_FIELDS] + [taluka_id])
        sets = ", ".join(f"{k} = %s" for k in FEATURE_FIELDS)
        cur.execute(
            f"UPDATE taluka_features SET {sets}, updated_at = CURRENT_TIMESTAMP WHERE taluka_id = %s",
            [d[k] for k in FEATURE_FIELDS] + [taluka_id],
        )
    return {"taluka_id": taluka_id}


@app.get("/api/analysis/{taluka_id}")
def analysis(taluka_id: int):
    """Reads the LATEST stored data for the taluka, adds the current time, runs the model."""
    now = datetime.now(IST)
    with db() as cur:
        taluka = fetch_taluka(cur, taluka_id)
        severity, probs = predict_severity(build_model_row(taluka, now))
        cur.execute(
            "INSERT INTO analysis_results (taluka_id, severity, prob_1, prob_2, prob_3, prob_4, action_text) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s)",
            (taluka_id, severity, probs[1], probs[2], probs[3], probs[4], ACTIONS[severity]),
        )
        cur.execute(
            "SELECT severity, analysed_at FROM analysis_results WHERE taluka_id = %s "
            "ORDER BY result_id DESC LIMIT 6",
            (taluka_id,),
        )
        history = cur.fetchall()[1:]  # earlier analyses, without the one just saved
    return {
        "taluka": {"taluka_id": taluka_id, "name": taluka["name"], "district": taluka["district"]},
        "severity": severity,
        "label": SEVERITY_LABELS[severity],
        "action": ACTIONS[severity],
        "probabilities": [
            {"severity": c, "label": SEVERITY_LABELS[c], "probability": round(p, 4)} for c, p in probs.items()
        ],
        "thresholds_used": USE_THRESHOLDS,
        "data_updated_at": taluka["updated_at"],
        "analysed_for": {
            "hour": now.hour,
            "day": now.strftime("%A"),
            "month": now.strftime("%B"),
            "as_of": now.strftime("%d %b %Y, %I:%M %p"),
        },
        "data_used": {k: taluka[k] for k in FEATURE_FIELDS},
        "history": history,
    }


@app.delete("/api/talukas/{taluka_id}")
def delete_taluka(taluka_id: int):
    with db() as cur:
        fetch_taluka(cur, taluka_id)  # 404 if it does not exist
        cur.execute("DELETE FROM analysis_results WHERE taluka_id = %s", (taluka_id,))
        cur.execute("DELETE FROM taluka_features WHERE taluka_id = %s", (taluka_id,))
        cur.execute("DELETE FROM talukas WHERE taluka_id = %s", (taluka_id,))
    return {"deleted": taluka_id}


# Web pages (static/index.html, view.html, form.html, analysis.html). Keep this LAST.
app.mount("/", StaticFiles(directory=BASE_DIR / "static", html=True), name="static")
