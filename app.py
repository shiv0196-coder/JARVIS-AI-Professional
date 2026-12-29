import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024

SYSTEM_PROMPT = """
You are JARVIS, a helpful, capable personal AI assistant.
Be clear, accurate, friendly, and practical.
Explain technical topics step by step.
If uncertain, say so.
Never ask users to expose passwords or API keys.
You cannot directly control the computer in this version.
"""

def get_client():
    key = os.getenv("GEMINI_API_KEY", "").strip()

    if not key or key == "paste_your_gemini_key_here":
        raise RuntimeError("Gemini API key is missing. Check your .env file.")

    return genai.Client(api_key=key)


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/api/health")
def health():
    return jsonify({"status": "online", "assistant": "JARVIS"})


@app.post("/api/chat")
def chat():
    data = request.get_json(silent=True) or {}
    message = str(data.get("message", "")).strip()
    history = data.get("history", [])

    if not message:
        return jsonify({"error": "Please enter a message."}), 400

    if len(message) > 12000:
        return jsonify({"error": "Message is too long."}), 400

    if not isinstance(history, list):
        history = []

    safe_history = []

    for item in history[-10:]:
        if isinstance(item, dict) and item.get("role") in ("user", "assistant"):
            content = item.get("content")

            if isinstance(content, str):
                safe_history.append({
                    "role": "user" if item["role"] == "user" else "model",
                    "parts": [{"text": content[:12000]}]
                })

    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()

    try:
        client = get_client()

        contents = safe_history + [
            {
                "role": "user",
                "parts": [{"text": message}]
            }
        ]

        response = client.models.generate_content(
            model=model,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT
            )
        )

        answer = (response.text or "").strip()

        if not answer:
            answer = "I couldn't produce a response. Please try again."

        return jsonify({
            "reply": answer,
            "model": model
        })

    except Exception:
        app.logger.exception("JARVIS Gemini API request failed")

        return jsonify({
            "error": "Gemini request failed. Check your API key, model availability, internet connection and API quota. See the VS Code terminal for details."
        }), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)