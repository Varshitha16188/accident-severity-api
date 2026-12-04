"""MySQL connection helper. Settings come from environment variables (or a local .env file)."""
import os
from contextlib import contextmanager

import pymysql
from dotenv import load_dotenv

load_dotenv()  # reads the local .env file if it exists (on Render the variables are set in the dashboard)


def _connect():
    use_ssl = os.getenv("DB_SSL", "false").lower() == "true"
    return pymysql.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "trauma_care"),
        cursorclass=pymysql.cursors.DictCursor,
        ssl={"check_hostname": False} if use_ssl else None,
        init_command="SET time_zone = '+05:30'",  # store and show times in Indian time
        connect_timeout=15,
    )


@contextmanager
def db():
    """Usage:  with db() as cur:  cur.execute(...)   - saves on success, undoes on error."""
    conn = _connect()
    try:
        with conn.cursor() as cur:
            yield cur
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
