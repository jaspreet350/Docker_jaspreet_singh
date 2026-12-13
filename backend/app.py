import os
from datetime import datetime, timezone
from flask import Flask, jsonify, request
from pymongo import MongoClient

app = Flask(__name__)

MONGO_URI = os.getenv("MONGO_URI", "")
DB_NAME = os.getenv("MONGO_DB_NAME", "flask_docker_assignment")
COLLECTION_NAME = os.getenv("MONGO_COLLECTION", "submissions")

client = MongoClient(MONGO_URI) if MONGO_URI else None
collection = client[DB_NAME][COLLECTION_NAME] if client else None
memory_store = []


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "mongodb_configured": bool(MONGO_URI)}), 200


@app.route("/submit", methods=["POST"])
def submit():
    payload = request.get_json(silent=True) or request.form.to_dict() or {}
    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip()
    message = str(payload.get("message", "")).strip()

    if not name or not message:
        return jsonify({"error": "Both 'name' and 'message' are required."}), 400

    record = {
        "name": name,
        "email": email,
        "message": message,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }

    if collection is not None:
        result = collection.insert_one(record.copy())
        record["_id"] = str(result.inserted_id)
    else:
        record["id"] = len(memory_store) + 1
        memory_store.append(record)

    return jsonify({"message": "Data submitted successfully", "data": record}), 201


@app.route("/view", methods=["GET"])
def view():
    if collection is not None:
        docs = list(collection.find({}, {"_id": 0}))
        return jsonify(docs), 200
    return jsonify(memory_store), 200


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=9000, debug=False)