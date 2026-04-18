"""
train_model.py
--------------
Run this script ONCE to generate the trained model file: model.pkl
Usage: python train_model.py
"""

import pickle
import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.tree import DecisionTreeRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score

# ── 1. Load the sklearn diabetes dataset ─────────────────────────────────────
data = load_diabetes()
X, y = data.data, data.target
feature_names = data.feature_names   # age, sex, bmi, bp, s1-s6

# ── 2. Train / test split ─────────────────────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# ── 3. Train the Decision Tree ────────────────────────────────────────────────
model = DecisionTreeRegressor(max_depth=5, random_state=42)
model.fit(X_train, y_train)

# ── 4. Quick evaluation ───────────────────────────────────────────────────────
preds = model.predict(X_test)
print(f"R² Score : {r2_score(y_test, preds):.3f}")
print(f"RMSE     : {mean_squared_error(y_test, preds, squared=False):.2f}")
print(f"Features : {feature_names}")

# ── 5. Save model + metadata ──────────────────────────────────────────────────
model_bundle = {
    "model": model,
    "feature_names": list(feature_names),
    "feature_importances": model.feature_importances_.tolist(),
}

with open("model.pkl", "wb") as f:
    pickle.dump(model_bundle, f)

print("\n✅  model.pkl saved successfully.")
