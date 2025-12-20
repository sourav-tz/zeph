import pandas as pd
from sklearn.preprocessing import LabelEncoder
from sklearn.linear_model import LinearRegression
import pickle

# =========================
# Load CSV
# =========================
df = pd.read_csv("ml/data/seasonal_prices.csv")

# First column = item name
df.rename(columns={df.columns[0]: "item"}, inplace=True)

# Month mapping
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
            continue   # 🔑 IMPORTANT FIX

        month_name = col[:3]
        if month_name not in month_map:
            continue

        month = month_map[month_name]

        records.append([item, month, price])

# =========================
# Create DataFrame
# =========================
data = pd.DataFrame(records, columns=["item", "month", "price"])

# Encode item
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
# Save model
# =========================
with open("ml/model.pkl", "wb") as f:
    pickle.dump((model, le), f)

print("✅ Model trained successfully (NaN handled)")