"""
app.py  ─  DiabetaPredict Flask Application (Redesigned v2)
-----------------------------------------------------------
Run:  python app.py
Then open:  http://127.0.0.1:5000
"""

import os
import pickle
import json
from datetime import datetime
from functools import wraps

import numpy as np
from flask import (
    Flask, render_template, request, redirect,
    url_for, session, flash, jsonify
)

# ══════════════════════════════════════════════════════════════════
#  App Configuration
# ══════════════════════════════════════════════════════════════════
app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "diabeta-secret-key-2024")

prediction_history = []

DEMO_USERS = {
    "admin":  "password123",
    "doctor": "healthai2024",
}

# ══════════════════════════════════════════════════════════════════
#  Load Model
# ══════════════════════════════════════════════════════════════════
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")

with open(MODEL_PATH, "rb") as f:
    bundle = pickle.load(f)

model              = bundle["model"]
FEATURE_NAMES      = bundle["feature_names"]
FEATURE_IMPORTANCE = bundle["feature_importances"]

FEATURE_LABELS = {
    "age": "Age",
    "sex": "Sex",
    "bmi": "BMI",
    "bp":  "Blood Pressure",
    "s1":  "Serum Cholesterol",
    "s2":  "LDL Cholesterol",
    "s3":  "HDL Cholesterol",
    "s4":  "Cholesterol/HDL Ratio",
    "s5":  "Serum Triglycerides",
    "s6":  "Blood Sugar",
}

# ══════════════════════════════════════════════════════════════════
#  Helpers
# ══════════════════════════════════════════════════════════════════
def classify_risk(score: float) -> dict:
    if score < 100:
        return {"label": "Low Risk",      "cls": "low",      "icon": "check",    "pct": int(score / 100 * 33),                           "color": "#22c55e"}
    elif score <= 200:
        return {"label": "Moderate Risk", "cls": "moderate", "icon": "warning",  "pct": int(33 + (score - 100) / 100 * 34),              "color": "#f59e0b"}
    else:
        return {"label": "High Risk",     "cls": "high",     "icon": "danger",   "pct": min(int(67 + (score - 200) / 151 * 33), 100),    "color": "#ef4444"}


def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if not session.get("logged_in"):
            return redirect(url_for("login"))
        return f(*args, **kwargs)
    return decorated


# ══════════════════════════════════════════════════════════════════
#  Auth Routes
# ══════════════════════════════════════════════════════════════════
@app.route("/login", methods=["GET", "POST"])
def login():
    if session.get("logged_in"):
        return redirect(url_for("dashboard"))

    error = None
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        if DEMO_USERS.get(username) == password:
            session["logged_in"] = True
            session["username"]  = username
            return redirect(url_for("dashboard"))
        else:
            error = "Invalid credentials. Try admin / password123"

    return render_template("login.html", error=error)


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


# ══════════════════════════════════════════════════════════════════
#  Dashboard
# ══════════════════════════════════════════════════════════════════
@app.route("/dashboard")
@login_required
def dashboard():
    return render_template(
        "dashboard.html",
        username=session.get("username", ""),
        recent=prediction_history[:5],
    )


# ══════════════════════════════════════════════════════════════════
#  Prediction Page
# ══════════════════════════════════════════════════════════════════
@app.route("/", methods=["GET", "POST"])
@login_required
def index():
    prediction_result = None
    form_values       = {}
    error_message     = None

    if request.method == "POST":
        try:
            raw_values = []
            for feat in FEATURE_NAMES:
                val = request.form.get(feat, "").strip()
                if val == "":
                    raise ValueError(f"Field '{feat}' is required.")
                raw_values.append(float(val))

            X_input = np.array(raw_values).reshape(1, -1)
            score   = float(model.predict(X_input)[0])
            risk    = classify_risk(score)

            prediction_result = {"score": round(score, 2), "risk": risk}

            prediction_history.insert(0, {
                "timestamp": datetime.now().strftime("%b %d, %Y  %H:%M"),
                "user":      session.get("username", "guest"),
                "score":     round(score, 2),
                "risk":      risk["label"],
                "cls":       risk["cls"],
                "inputs":    dict(zip(FEATURE_NAMES, raw_values)),
            })
            if len(prediction_history) > 50:
                prediction_history.pop()

            form_values = {feat: request.form.get(feat, "") for feat in FEATURE_NAMES}

        except ValueError as ve:
            error_message = str(ve)
            form_values   = {feat: request.form.get(feat, "") for feat in FEATURE_NAMES}
        except Exception as ex:
            error_message = f"Unexpected error: {ex}"

    fi_labels = [FEATURE_LABELS.get(n, n) for n in FEATURE_NAMES]
    fi_values = [round(v * 100, 2) for v in FEATURE_IMPORTANCE]

    return render_template(
        "index.html",
        feature_names   = FEATURE_NAMES,
        feature_labels  = FEATURE_LABELS,
        prediction      = prediction_result,
        form_values     = form_values,
        error_message   = error_message,
        history         = prediction_history[:10],
        fi_labels_json  = json.dumps(fi_labels),
        fi_values_json  = json.dumps(fi_values),
        username        = session.get("username", ""),
    )


@app.route("/clear-history", methods=["POST"])
@login_required
def clear_history():
    prediction_history.clear()
    return jsonify({"status": "ok"})


# ══════════════════════════════════════════════════════════════════
#  Entry Point
# ══════════════════════════════════════════════════════════════════
if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
