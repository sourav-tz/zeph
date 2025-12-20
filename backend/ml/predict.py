import sys
import json
import pickle
import pandas as pd
from datetime import datetime

# 🔹 model load
with open("ml/model.pkl", "rb") as f:
    model, le = pickle.load(f)

# 🔹 input from Node
data = json.loads(sys.argv[1])

item = data["item"]
month = int(data["month"])

# 🔥 CURRENT DATE LOGIC
now = datetime.now()
current_year = now.year
current_month = now.month

# 👉 future year auto decide
if month < current_month:
    year = current_year + 1
else:
    year = current_year

# 🔹 encode item
item_encoded = le.transform([item])[0]

# 🔹 model input
X = pd.DataFrame(
    [[item_encoded, month]],
    columns=["item_encoded", "month"]
)

price = model.predict(X)[0]

# 🔹 output
print(json.dumps({
    "price": round(float(price), 2),
    "year": year
}))