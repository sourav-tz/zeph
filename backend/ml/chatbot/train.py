import json
import pickle
import nltk
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
import os

nltk.download("punkt")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
INTENTS_PATH = os.path.join(BASE_DIR, "intents.json")

# 🔑 SAVE IN ONE CENTRAL PLACE
MODEL_PATH = os.path.join(BASE_DIR, "..", "models", "chatbot_model.pkl")

with open(INTENTS_PATH, "r") as f:
    intents = json.load(f)

texts = []
labels = []

for intent in intents["intents"]:
    for pattern in intent["patterns"]:
        texts.append(pattern.lower())
        labels.append(intent["tag"])

vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(texts)

model = LogisticRegression(max_iter=1000)
model.fit(X, labels)

os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)

with open(MODEL_PATH, "wb") as f:
    pickle.dump((model, vectorizer, intents), f)

print("✅ Chatbot model trained & saved (ml/models/chatbot_model.pkl)")