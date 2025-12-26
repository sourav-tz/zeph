import pandas as pd
from sklearn.preprocessing import LabelEncoder
from sklearn.linear_model import LinearRegression
import pickle
import os

# =========================
# Absolute paths (safe)
# =========================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "data", "seasonal_prices.csv")
MODEL_PATH = os.path.join(BASE_DIR, "..", "models", "seasonal_price_model.pkl")

# =========================
# Load CSV
# =========================
df = pd.read_csv(DATA_PATH)

# First column = item name
df.rename(columns={df.columns[0]: "item"}, inplace=True)

month_map = {
    "Jan": 1, "Feb": 2, "Mar": 3, "Apr": 4,
    "May": 5, "Jun": 6, "Jul": 7, "Aug": 8,
    "Sep": 9, "Oct": 10, "Nov": 11, "Dec": 12
}

records = []

# =========================
# Wide → Long (skip NaN)
# =========================
for _, row in df.iterrows():
    item = row["item"]

    for col in df.columns[1:]:
        price = row[col]

        if pd.isna(price):
            continue

        month_name = col[:3]
        if month_name not in month_map:
            continue

        month = month_map[month_name]
        records.append([item, month, price])

# =========================
# Create DataFrame
# =========================
data = pd.DataFrame(records, columns=["item", "month", "price"])

le = LabelEncoder()
data["item_encoded"] = le.fit_transform(data["item"])

X = data[["item_encoded", "month"]]
y = data["price"]

# =========================
# Train model
# =========================
model = LinearRegression()
model.fit(X, y)

# =========================
# Save model (SAFE)
# =========================
os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)

with open(MODEL_PATH, "wb") as f:
    pickle.dump((model, le), f)

print("✅ Seasonal price model trained & saved")