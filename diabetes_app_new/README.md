# 🩺 DiabetaPredict — AI-Powered Diabetes Progression Estimator

A **production-quality Flask web application** that predicts diabetes disease progression using a trained Decision Tree Regressor model, complete with risk classification, feature importance visualization, user authentication, and prediction history.

---

## 🖥️ Live Preview

| Login Screen | Dashboard | Prediction Result |
|---|---|---|
| Two-panel sleek login with demo credentials | Full biomarker form + live chart | Color-coded risk card (green / yellow / red) |

---

## 🚀 Quick Start

### 1. Clone / unzip the project

```bash
unzip diabetes_app.zip
cd diabetes_app
```

### 2. Create a virtual environment (recommended)

```bash
# macOS / Linux
python3 -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Train & save the model

> **Skip this step** if `model.pkl` is already present in the root folder.

```bash
python train_model.py
```

This trains a Decision Tree Regressor on the sklearn Diabetes dataset and saves `model.pkl`.

### 5. Run the application

```bash
python app.py
```

Open your browser: **http://127.0.0.1:5000**

---

## 🔐 Demo Login Credentials

| Username | Password |
|---|---|
| `admin` | `password123` |
| `doctor` | `healthai2024` |

---

## 📁 Project Structure

```
diabetes_app/
│
├── app.py                  # Flask application — routes, auth, prediction logic
├── train_model.py          # Script to train & save model.pkl
├── model.pkl               # Serialized trained model (auto-generated)
├── requirements.txt        # Python dependencies
│
├── templates/
│   ├── index.html          # Main dashboard (form + results + chart + history)
│   └── login.html          # Authentication page
│
└── static/
    ├── css/
    │   └── style.css       # Full custom dark-theme CSS
    └── js/
        ├── app.js          # Interactivity: sample data, form validation, history
        └── chart_init.js   # Chart.js feature importance horizontal bar chart
```

---

## 🧠 Model Details

| Property | Value |
|---|---|
| Algorithm | Decision Tree Regressor |
| Dataset | sklearn `load_diabetes()` |
| Features | 10 normalized biomarkers (age, sex, bmi, bp, s1–s6) |
| Target | Diabetes progression score (quantitative measure) |
| Max Depth | 5 |
| Train/Test Split | 80 / 20 |

### Risk Classification

| Score Range | Risk Level | Colour |
|---|---|---|
| < 100 | 🟢 Low Risk | Green |
| 100 – 200 | 🟡 Moderate Risk | Yellow |
| > 200 | 🔴 High Risk | Red |

---

## ✨ Features

- **🔐 Login System** — Flask session-based auth with demo accounts
- **📊 Feature Importance Chart** — Horizontal bar chart (Chart.js) showing model explainability
- **📈 Risk Meter** — Animated progress bar showing score position in range
- **🕐 Prediction History** — Stores last 10 predictions in memory per session
- **🧪 Sample Data Fill** — One-click auto-fill with representative values
- **⚠️ Input Validation** — Both client-side and server-side error handling
- **📱 Responsive Design** — Works on all screen sizes

---

## 🛠️ Customization

### Swap the model
Replace `model.pkl` with any sklearn regressor that outputs a numeric score. Update `FEATURE_NAMES` in `train_model.py` and `FEATURE_LABELS` in `app.py`.

### Add real user DB
Replace the `DEMO_USERS` dict in `app.py` with SQLAlchemy + bcrypt for production use.

### Deploy to production
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 app:app
```

---

## 📦 Dependencies

```
flask>=3.0.0
scikit-learn>=1.3.0
numpy>=1.24.0
```

Frontend (CDN, no install needed):
- Bootstrap 5.3
- Bootstrap Icons 1.11
- Chart.js 4.4
- Google Fonts (Syne + DM Sans)

---

## 👨‍💻 Built With

| Layer | Technology |
|---|---|
| Backend | Python · Flask |
| ML | scikit-learn · Decision Tree Regressor |
| Frontend | HTML5 · CSS3 · Bootstrap 5 |
| Charts | Chart.js 4 |
| Auth | Flask Sessions |
| Styling | Custom CSS Variables · Dark Theme |

---

*Built as a portfolio-quality ML web application demonstrating end-to-end model deployment.*
