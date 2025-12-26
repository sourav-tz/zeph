import sys
import json
import pickle
import os
import random

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "models", "chatbot_model.pkl")

with open(MODEL_PATH, "rb") as f:
    model, vectorizer, intents = pickle.load(f)

data = json.loads(sys.argv[1])
message = data.get("message", "").lower()

X = vectorizer.transform([message])
tag = model.predict(X)[0]

for intent in intents["intents"]:
    if intent["tag"] == tag:
        reply = random.choice(intent["responses"])
        break
else:
    reply = "Sorry, I didn't understand that."

print(json.dumps({ "reply": reply }))