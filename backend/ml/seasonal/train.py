import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import PolynomialFeatures
import pickle
import os

# =========================
# CONFIG
# =========================
BASE_YEAR_PRICE = 1500  # ₹ per quintal (2011–12 wheat price)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "data", "seasonal_prices.csv")
MODEL_PATH = os.path.join(BASE_DIR, "..", "models", "wheat_price_model.pkl")

# =========================
# Load CSV
# =========================
df = pd.read_csv(DATA_PATH)
df.rename(columns={df.columns[0]: "item"}, inplace=True)

month_map = {
    "Jan": 1, "Feb": 2, "Mar": 3, "Apr": 4,
    "May": 5, "Jun": 6, "Jul": 7, "Aug": 8,
    "Sep": 9, "Oct": 10, "Nov": 11, "Dec": 12
}

records = []

# =========================
# Wide → Long
# =========================
for _, row in df.iterrows():
    for col in df.columns[1:]:
        if pd.isna(row[col]):
            continue

        month = month_map[col[:3]]
        wpi_index = row[col]

        # 🔥 INDEX → ACTUAL PRICE
        actual_price = (BASE_YEAR_PRICE * wpi_index) / 100

        records.append([month, actual_price])

data = pd.DataFrame(records, columns=["month", "price"])

# =========================
# Cyclic month encoding
# =========================
data["month_sin"] = np.sin(2 * np.pi * data["month"] / 12)
data["month_cos"] = np.cos(2 * np.pi * data["month"] / 12)

X = data[["month_sin", "month_cos"]]
y = data["price"]

# =========================
# Model (Polynomial Regression)
# =========================
model = Pipeline([
    ("poly", PolynomialFeatures(degree=2)),
    ("lr", LinearRegression())
])

model.fit(X, y)

# =========================
# Save model
# =========================
os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
with open(MODEL_PATH, "wb") as f:
    pickle.dump(model, f)

print("✅ Wheat ACTUAL PRICE prediction model trained & saved")