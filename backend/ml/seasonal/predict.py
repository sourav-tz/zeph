import sys
import json
import pickle
import pandas as pd
from datetime import datetime
import os

# =========================
# Absolute path (Render + Local safe)
# =========================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "models", "seasonal_price_model.pkl")

# =========================
# Load model
# =========================
with open(MODEL_PATH, "rb") as f:
    model, le = pickle.load(f)

# =========================
# Input from Node
# =========================
data = json.loads(sys.argv[1])

item = data.get("item")
month = int(data.get("month"))

if not item or not month:
    print(json.dumps({"error": "Invalid input"}))
    sys.exit(1)

# =========================
# Date logic
# =========================
now = datetime.now()
current_year = now.year
current_month = now.month

# current & past month → next year
# future month → current year
if month <= current_month:
    year = current_year + 1
else:
    year = current_year

# =========================
# Encode item
# =========================
item_encoded = le.transform([item])[0]

X = pd.DataFrame(
    [[item_encoded, month]],
    columns=["item_encoded", "month"]
)

price = model.predict(X)[0]

# =========================
# Output
# =========================
print(json.dumps({
    "price": round(float(price), 2),
    "year": year
}))