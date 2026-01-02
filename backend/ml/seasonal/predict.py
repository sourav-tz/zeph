import sys
import json
import pickle
import pandas as pd
import numpy as np
from datetime import datetime
import os

# =========================
# Absolute path
# =========================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "models", "wheat_price_model.pkl")

# =========================
# Load model
# =========================
with open(MODEL_PATH, "rb") as f:
    model = pickle.load(f)

# =========================
# Item-wise price multipliers
# =========================
ITEM_MULTIPLIER = {
    "Wheat": 1.0,
    "Rice": 1.1,
    "Onion": 0.8,
    "Potato": 0.6,
    "Carrot": 0.7,
    "Moong": 1.4,
    "Black Pepper": 6.0
}

# =========================
# Input from Node
# =========================
data = json.loads(sys.argv[1])

item = data.get("item")
month = data.get("month")

if item is None or month is None or not (1 <= int(month) <= 12):
    print(json.dumps({"error": "Invalid input"}))
    sys.exit(1)

month = int(month)

# =========================
# Year logic
# =========================
now = datetime.now()
current_year = now.year
current_month = now.month
year = current_year + 1 if month <= current_month else current_year

# =========================
# Cyclic month encoding
# =========================
month_sin = np.sin(2 * np.pi * month / 12)
month_cos = np.cos(2 * np.pi * month / 12)

X = pd.DataFrame(
    [[month_sin, month_cos]],
    columns=["month_sin", "month_cos"]
)

# =========================
# Predict base price (kg)
# =========================
base_price_quintal = model.predict(X)[0]
base_price_kg = base_price_quintal / 100

# =========================
# Apply item multiplier
# =========================
multiplier = ITEM_MULTIPLIER.get(item, 1.0)
final_price = base_price_kg * multiplier

# =========================
# Output
# =========================
print(json.dumps({
    "item": item,
    "price": round(float(final_price), 2),
    "year": year,
    "unit": "₹ per kg"
}))