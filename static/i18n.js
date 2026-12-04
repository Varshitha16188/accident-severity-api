// Language support for all pages (English, Hindi, Telugu).
// To add a language: add it to LANGS and add one block to TRANSLATIONS with the same keys as "en".

// true  = the language page appears every time the app is opened (new tab or browser restart)
// false = the chosen language is remembered on this computer
const ASK_EVERY_VISIT = true;

const LANGS = {
  en: { name: "English", locale: "en-IN" },
  hi: { name: "हिन्दी", locale: "hi-IN" },
  te: { name: "తెలుగు", locale: "te-IN" },
};

function store() {
  try { return ASK_EVERY_VISIT ? sessionStorage : localStorage; } catch (_) { return null; }
}
function getLang() {
  try { const v = store().getItem("app_lang"); return LANGS[v] ? v : null; } catch (_) { return null; }
}
function setLang(l) {
  try { store().setItem("app_lang", l); } catch (_) {}
}
const currentPage = () => (location.pathname.split("/").pop() || "index.html") + location.search;

// First visit: send the person to the language page, then bring them back
(function gate() {
  const page = location.pathname.split("/").pop() || "index.html";
  if (page !== "lang.html" && !getLang()) {
    location.replace("lang.html?next=" + encodeURIComponent(currentPage()));
  }
})();

const TRANSLATIONS = {
  en: {
    brand: "Taluka Trauma Readiness",
    nav_dashboard: "Dashboard", nav_add: "Add taluka", nav_language: "Language",
    idx_h1: "Talukas",
    idx_sub: "Open a taluka to see its data, or run an analysis of likely accident severity.",
    th_taluka: "Taluka", th_district: "District", th_last: "Last analysis", th_updated: "Data updated",
    btn_view: "View", btn_run: "Run analysis", btn_delete: "Delete", btn_edit: "Edit",
    stat_talukas: "talukas", stat_serious: "serious or most severe at last analysis", stat_notyet: "not analysed yet",
    loading_list: "Loading talukas...", loading: "Loading...",
    empty_a: "No talukas yet.", empty_link: "Add the first taluka", empty_b: "to get started.",
    err_load: "Could not load talukas.", err_delete: "Could not delete the taluka.",
    err_notfound: "Taluka not found.", err_generic: "Something went wrong. Please try again.",
    err_noselect: "No taluka selected. Go back to the dashboard and choose one.",
    confirm_delete: "Delete \"{name}\"? This also removes its saved analysis history and cannot be undone.",
    badge_none: "Not analysed", na: "Not available",
    sev_1: "Minor", sev_2: "Moderate", sev_3: "Serious", sev_4: "Most severe",
    form_add: "Add taluka", form_edit: "Edit taluka",
    form_sub: "Save the taluka's details here. Analysis always uses the latest saved values.",
    sec_resources: "Taluka and emergency resources", sec_location: "Location and roads", sec_weather: "Weather",
    lbl_name: "Taluka name", lbl_district: "District", lbl_amb: "Ambulances", lbl_beds: "Trauma beds",
    lbl_centre: "Nearest trauma centre", lbl_lat: "Latitude", lbl_lng: "Longitude", lbl_cond: "Conditions",
    lbl_temp: "Temperature (°F)", lbl_press: "Pressure (inches)", lbl_hum: "Humidity (%)",
    lbl_wind: "Wind speed (mph)", lbl_vis: "Visibility (miles)",
    chk_signal: "Traffic signal", chk_crossing: "Pedestrian crossing", chk_junction: "Junction", chk_stop: "Stop sign",
    form_note: "Hour, day and month are filled in automatically when you run an analysis.",
    btn_save: "Save taluka", btn_savechg: "Save changes", btn_cancel: "Cancel",
    w_Clear: "Clear", w_Cloudy: "Cloudy", w_Fog_Haze: "Fog or haze", w_Other: "Other",
    w_Rain: "Rain", w_Snow_Ice: "Snow or ice", w_Storm: "Storm", w_Unknown: "Unknown",
    view_sub: "{district} district. Data updated {date}.",
    back_dash: "Back to dashboard", sec_res_view: "Emergency resources", not_entered: "Not entered",
    yes: "Yes", no: "No", none: "None",
    dt_temp: "Temperature", dt_press: "Pressure", dt_hum: "Humidity", dt_wind: "Wind speed", dt_vis: "Visibility",
    dt_roads: "Road features",
    view_note: "Hour, day and month are not stored. They are read from the clock each time you run an analysis.",
    running: "Running analysis...",
    an_sub: "{district} district. Analysed {asof}. Data last updated {date}.",
    btn_viewdata: "View data", btn_again: "Run again",
    pred_sev: "Predicted severity", rec_action: "Recommended action", chance: "Chance of each severity level",
    thr_note: "Severity 1 and 4 use tuned cut-offs, so the result can differ from the single longest bar.",
    data_used: "Data used", time_used: "Time used (from the clock)",
    hour: "Hour", day: "Day", month: "Month",
    earlier: "Earlier analyses", first: "This is the first analysis for this taluka.",
    map_title: "Risk map", map_sub: "Colour shows the severity at the last analysis. Click a marker for details.",
    map_fail: "The map could not load. Check the internet connection.", map_location: "Location on map",
    action_1: "Routine monitoring. Standard ambulance coverage is enough.",
    action_2: "Keep the nearest primary health centre on alert and check ambulance availability.",
    action_3: "Place ambulances on standby and inform the nearest hospital.",
    action_4: "Activate the trauma centre, deploy ambulances now and alert the nearest higher-level facility.",
  },

  hi: {
    brand: "तालुका ट्रॉमा तैयारी",
    nav_dashboard: "डैशबोर्ड", nav_add: "तालुका जोड़ें", nav_language: "भाषा",
    idx_h1: "तालुका",
    idx_sub: "किसी तालुका का डेटा देखें, या संभावित दुर्घटना गंभीरता का विश्लेषण चलाएँ।",
    th_taluka: "तालुका", th_district: "ज़िला", th_last: "पिछला विश्लेषण", th_updated: "डेटा अपडेट",
    btn_view: "देखें", btn_run: "विश्लेषण चलाएँ", btn_delete: "हटाएँ", btn_edit: "संपादित करें",
    stat_talukas: "तालुका", stat_serious: "पिछले विश्लेषण में गंभीर या अत्यंत गंभीर", stat_notyet: "अभी विश्लेषण नहीं हुआ",
    loading_list: "तालुका लोड हो रहे हैं...", loading: "लोड हो रहा है...",
    empty_a: "अभी कोई तालुका नहीं है।", empty_link: "पहला तालुका जोड़ें", empty_b: "और शुरू करें।",
    err_load: "तालुका लोड नहीं हो सके।", err_delete: "तालुका हटाया नहीं जा सका।",
    err_notfound: "तालुका नहीं मिला।", err_generic: "कुछ गड़बड़ हो गई। कृपया फिर से प्रयास करें।",
    err_noselect: "कोई तालुका चुना नहीं गया। डैशबोर्ड पर वापस जाकर एक चुनें।",
    confirm_delete: "\"{name}\" हटाएँ? इसका सहेजा हुआ विश्लेषण इतिहास भी हट जाएगा और इसे वापस नहीं किया जा सकता।",
    badge_none: "विश्लेषण नहीं हुआ", na: "उपलब्ध नहीं",
    sev_1: "मामूली", sev_2: "मध्यम", sev_3: "गंभीर", sev_4: "अत्यंत गंभीर",
    form_add: "तालुका जोड़ें", form_edit: "तालुका संपादित करें",
    form_sub: "तालुका का विवरण यहाँ सहेजें। विश्लेषण हमेशा नवीनतम सहेजे गए मान उपयोग करता है।",
    sec_resources: "तालुका और आपातकालीन संसाधन", sec_location: "स्थान और सड़कें", sec_weather: "मौसम",
    lbl_name: "तालुका का नाम", lbl_district: "ज़िला", lbl_amb: "एम्बुलेंस", lbl_beds: "ट्रॉमा बेड",
    lbl_centre: "निकटतम ट्रॉमा सेंटर", lbl_lat: "अक्षांश", lbl_lng: "देशांतर", lbl_cond: "स्थिति",
    lbl_temp: "तापमान (°F)", lbl_press: "दबाव (इंच)", lbl_hum: "आर्द्रता (%)",
    lbl_wind: "हवा की गति (mph)", lbl_vis: "दृश्यता (मील)",
    chk_signal: "ट्रैफ़िक सिग्नल", chk_crossing: "पैदल क्रॉसिंग", chk_junction: "चौराहा", chk_stop: "स्टॉप चिह्न",
    form_note: "घंटा, दिन और महीना विश्लेषण चलाने पर अपने-आप भर जाते हैं।",
    btn_save: "तालुका सहेजें", btn_savechg: "बदलाव सहेजें", btn_cancel: "रद्द करें",
    w_Clear: "साफ़", w_Cloudy: "बादल छाए", w_Fog_Haze: "कोहरा या धुंध", w_Other: "अन्य",
    w_Rain: "बारिश", w_Snow_Ice: "बर्फ़ या पाला", w_Storm: "तूफ़ान", w_Unknown: "अज्ञात",
    view_sub: "{district} ज़िला। डेटा अपडेट: {date}।",
    back_dash: "डैशबोर्ड पर वापस", sec_res_view: "आपातकालीन संसाधन", not_entered: "दर्ज नहीं",
    yes: "हाँ", no: "नहीं", none: "कोई नहीं",
    dt_temp: "तापमान", dt_press: "दबाव", dt_hum: "आर्द्रता", dt_wind: "हवा की गति", dt_vis: "दृश्यता",
    dt_roads: "सड़क की विशेषताएँ",
    view_note: "घंटा, दिन और महीना सहेजे नहीं जाते। हर बार विश्लेषण चलाने पर इन्हें घड़ी से पढ़ा जाता है।",
    running: "विश्लेषण चल रहा है...",
    an_sub: "{district} ज़िला। विश्लेषण का समय: {asof}। डेटा का अंतिम अपडेट: {date}।",
    btn_viewdata: "डेटा देखें", btn_again: "फिर से चलाएँ",
    pred_sev: "अनुमानित गंभीरता", rec_action: "अनुशंसित कार्रवाई", chance: "हर गंभीरता स्तर की संभावना",
    thr_note: "गंभीरता 1 और 4 के लिए ट्यून की गई सीमाएँ उपयोग होती हैं, इसलिए परिणाम सबसे लंबी पट्टी से अलग हो सकता है।",
    data_used: "उपयोग किया गया डेटा", time_used: "उपयोग किया गया समय (घड़ी से)",
    hour: "घंटा", day: "दिन", month: "महीना",
    earlier: "पिछले विश्लेषण", first: "इस तालुका का यह पहला विश्लेषण है।",
    map_title: "जोखिम मानचित्र", map_sub: "रंग पिछले विश्लेषण की गंभीरता दिखाता है। विवरण के लिए मार्कर पर क्लिक करें।",
    map_fail: "मानचित्र लोड नहीं हो सका। इंटरनेट कनेक्शन जाँचें।", map_location: "मानचित्र पर स्थान",
    action_1: "नियमित निगरानी। सामान्य एम्बुलेंस कवरेज पर्याप्त है।",
    action_2: "निकटतम प्राथमिक स्वास्थ्य केंद्र को अलर्ट पर रखें और एम्बुलेंस की उपलब्धता जाँचें।",
    action_3: "एम्बुलेंस को स्टैंडबाय पर रखें और निकटतम अस्पताल को सूचित करें।",
    action_4: "ट्रॉमा सेंटर को सक्रिय करें, अभी एम्बुलेंस तैनात करें और निकटतम उच्च-स्तरीय सुविधा को सचेत करें।",
  },

  te: {
    brand: "తాలూకా ట్రామా సంసిద్ధత",
    nav_dashboard: "డాష్‌బోర్డ్", nav_add: "తాలూకా జోడించండి", nav_language: "భాష",
    idx_h1: "తాలూకాలు",
    idx_sub: "ఒక తాలూకాను తెరిచి దాని డేటాను చూడండి, లేదా ప్రమాద తీవ్రత అంచనా విశ్లేషణను నడపండి.",
    th_taluka: "తాలూకా", th_district: "జిల్లా", th_last: "చివరి విశ్లేషణ", th_updated: "డేటా నవీకరణ",
    btn_view: "చూడండి", btn_run: "విశ్లేషణ నడపండి", btn_delete: "తొలగించండి", btn_edit: "సవరించండి",
    stat_talukas: "తాలూకాలు", stat_serious: "చివరి విశ్లేషణలో తీవ్రమైన లేదా అత్యంత తీవ్రమైన", stat_notyet: "ఇంకా విశ్లేషించలేదు",
    loading_list: "తాలూకాలు లోడ్ అవుతున్నాయి...", loading: "లోడ్ అవుతోంది...",
    empty_a: "ఇంకా తాలూకాలు లేవు.", empty_link: "మొదటి తాలూకాను జోడించండి", empty_b: "ప్రారంభించడానికి.",
    err_load: "తాలూకాలను లోడ్ చేయలేకపోయాం.", err_delete: "తాలూకాను తొలగించలేకపోయాం.",
    err_notfound: "తాలూకా కనుగొనబడలేదు.", err_generic: "ఏదో తప్పు జరిగింది. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    err_noselect: "ఏ తాలూకా ఎంచుకోలేదు. డాష్‌బోర్డ్‌కు తిరిగి వెళ్లి ఒకదాన్ని ఎంచుకోండి.",
    confirm_delete: "\"{name}\" ను తొలగించాలా? దీని సేవ్ చేసిన విశ్లేషణ చరిత్ర కూడా తొలగించబడుతుంది, దీన్ని తిరిగి పొందలేరు.",
    badge_none: "విశ్లేషించలేదు", na: "అందుబాటులో లేదు",
    sev_1: "తక్కువ", sev_2: "మధ్యస్థ", sev_3: "తీవ్రమైన", sev_4: "అత్యంత తీవ్రమైన",
    form_add: "తాలూకా జోడించండి", form_edit: "తాలూకాను సవరించండి",
    form_sub: "తాలూకా వివరాలను ఇక్కడ సేవ్ చేయండి. విశ్లేషణ ఎల్లప్పుడూ తాజాగా సేవ్ చేసిన విలువలను ఉపయోగిస్తుంది.",
    sec_resources: "తాలూకా మరియు అత్యవసర వనరులు", sec_location: "ప్రదేశం మరియు రహదారులు", sec_weather: "వాతావరణం",
    lbl_name: "తాలూకా పేరు", lbl_district: "జిల్లా", lbl_amb: "అంబులెన్స్‌లు", lbl_beds: "ట్రామా బెడ్‌లు",
    lbl_centre: "సమీప ట్రామా కేంద్రం", lbl_lat: "అక్షాంశం", lbl_lng: "రేఖాంశం", lbl_cond: "పరిస్థితులు",
    lbl_temp: "ఉష్ణోగ్రత (°F)", lbl_press: "పీడనం (అంగుళాలు)", lbl_hum: "తేమ (%)",
    lbl_wind: "గాలి వేగం (mph)", lbl_vis: "దృశ్యమానత (మైళ్లు)",
    chk_signal: "ట్రాఫిక్ సిగ్నల్", chk_crossing: "పాదచారుల క్రాసింగ్", chk_junction: "జంక్షన్", chk_stop: "స్టాప్ గుర్తు",
    form_note: "విశ్లేషణ నడిపినప్పుడు గంట, రోజు, నెల స్వయంచాలకంగా నింపబడతాయి.",
    btn_save: "తాలూకాను సేవ్ చేయండి", btn_savechg: "మార్పులను సేవ్ చేయండి", btn_cancel: "రద్దు చేయండి",
    w_Clear: "స్పష్టం", w_Cloudy: "మేఘావృతం", w_Fog_Haze: "పొగమంచు లేదా మసక", w_Other: "ఇతర",
    w_Rain: "వర్షం", w_Snow_Ice: "మంచు లేదా ఐస్", w_Storm: "తుఫాను", w_Unknown: "తెలియదు",
    view_sub: "{district} జిల్లా. డేటా నవీకరణ: {date}.",
    back_dash: "డాష్‌బోర్డ్‌కు తిరిగి", sec_res_view: "అత్యవసర వనరులు", not_entered: "నమోదు చేయలేదు",
    yes: "అవును", no: "కాదు", none: "ఏదీ లేదు",
    dt_temp: "ఉష్ణోగ్రత", dt_press: "పీడనం", dt_hum: "తేమ", dt_wind: "గాలి వేగం", dt_vis: "దృశ్యమానత",
    dt_roads: "రహదారి లక్షణాలు",
    view_note: "గంట, రోజు, నెల నిల్వ చేయబడవు. ప్రతిసారి విశ్లేషణ నడిపినప్పుడు వాటిని గడియారం నుండి తీసుకుంటారు.",
    running: "విశ్లేషణ నడుస్తోంది...",
    an_sub: "{district} జిల్లా. విశ్లేషణ సమయం: {asof}. డేటా చివరి నవీకరణ: {date}.",
    btn_viewdata: "డేటా చూడండి", btn_again: "మళ్ళీ నడపండి",
    pred_sev: "అంచనా తీవ్రత", rec_action: "సిఫార్సు చేసిన చర్య", chance: "ప్రతి తీవ్రత స్థాయి సంభావ్యత",
    thr_note: "తీవ్రత 1 మరియు 4 కోసం ట్యూన్ చేసిన పరిమితులు ఉపయోగిస్తారు, కాబట్టి ఫలితం అత్యంత పొడవైన బార్‌కు భిన్నంగా ఉండవచ్చు.",
    data_used: "ఉపయోగించిన డేటా", time_used: "ఉపయోగించిన సమయం (గడియారం నుండి)",
    hour: "గంట", day: "రోజు", month: "నెల",
    earlier: "మునుపటి విశ్లేషణలు", first: "ఈ తాలూకాకు ఇది మొదటి విశ్లేషణ.",
    map_title: "ప్రమాద మ్యాప్", map_sub: "రంగు చివరి విశ్లేషణలో తీవ్రతను చూపుతుంది. వివరాల కోసం మార్కర్‌ను క్లిక్ చేయండి.",
    map_fail: "మ్యాప్ లోడ్ కాలేదు. ఇంటర్నెట్ కనెక్షన్‌ను తనిఖీ చేయండి.", map_location: "మ్యాప్‌లో ప్రదేశం",
    action_1: "సాధారణ పర్యవేక్షణ. సాధారణ అంబులెన్స్ కవరేజ్ సరిపోతుంది.",
    action_2: "సమీప ప్రాథమిక ఆరోగ్య కేంద్రాన్ని అప్రమత్తంగా ఉంచండి మరియు అంబులెన్స్ లభ్యతను తనిఖీ చేయండి.",
    action_3: "అంబులెన్స్‌లను స్టాండ్‌బైలో ఉంచి సమీప ఆసుపత్రికి తెలియజేయండి.",
    action_4: "ట్రామా కేంద్రాన్ని సక్రియం చేయండి, ఇప్పుడే అంబులెన్స్‌లను పంపండి మరియు సమీప ఉన్నత స్థాయి సౌకర్యానికి హెచ్చరిక ఇవ్వండి.",
  },
};

// t("key") or t("key", { name: "..." }) gives the text in the chosen language
function t(key, vars) {
  const lang = getLang() || "en";
  let s = (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) ?? TRANSLATIONS.en[key] ?? key;
  if (vars) for (const k in vars) s = s.split("{" + k + "}").join(vars[k]);
  return s;
}
const locale = () => LANGS[getLang() || "en"].locale;

// Fill every element that has data-i18n and point the Language link back to this page
function applyI18n() {
  document.documentElement.lang = getLang() || "en";
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-langlink]").forEach(a => { a.href = "lang.html?next=" + encodeURIComponent(currentPage()); });
}
applyI18n();
