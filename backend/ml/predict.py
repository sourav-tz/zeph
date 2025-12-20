import sys
import json
import pickle
import pandas as pd
from datetime import datetime
import os

# 🔹 absolute path (Render + local safe)
# BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# MODEL_PATH = os.path.join(BASE_DIR, "model.pkl")

# 🔹 load model
with open("ml/model.pkl", "rb") as f:
    model, le = pickle.load(f)
# with open(MODEL_PATH, "rb") as f:
#     model, le = pickle.load(f)

# 🔹 input from Node
data = json.loads(sys.argv[1])

item = data.get("item")
month = int(data.get("month"))

if not item or not month:
    print(json.dumps({"error": "Invalid input"}))
    sys.exit(1)

# 🔥 CURRENT DATE LOGIC
now = datetime.now()
current_year = now.year
current_month = now.month

# 👉 future year auto decide
# current month & past month → next year
# future month → current year
if month <= current_month:
    year = current_year + 1
else:
    year = current_year

# 🔹 encode item
item_encoded = le.transform([item])[0]

# 🔹 model input (NO year in model)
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