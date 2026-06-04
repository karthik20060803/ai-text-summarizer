"""
AI Text Summarizer - Flask Backend
Uses Google Gemini API to generate text summaries of varying lengths.
"""

import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)

# Configure Gemini API with the key from environment variables
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# Summary type configurations: each maps to a specific prompt instruction
SUMMARY_PROMPTS = {
    "short": (
        "Summarize the following text in 2-3 sentences. "
        "Capture only the most essential point."
    ),
    "medium": (
        "Summarize the following text in a concise paragraph (5-7 sentences). "
        "Cover the main ideas only "
        "without going into too much detail."
    ),
    "detailed": (
        "Write a detailed summary of the following text. "
        "Include the main argument, key supporting points, important details, "
        "and any conclusions or recommendations. Use multiple paragraphs if needed."
    ),
}


def count_words(text: str) -> int:
    """Count words in a string, handling extra whitespace."""
    return len(text.split()) if text.strip() else 0


@app.route("/")
def index():
    """Render the main application page."""
    return render_template("index.html")


@app.route("/summarize", methods=["POST"])
def summarize():
    """
    Handle summarization requests.
    Expects JSON body: { "text": str, "summary_type": "short"|"medium"|"detailed" }
    Returns JSON: { "summary": str, "original_word_count": int, "summary_word_count": int }
    """
    # Validate API key is configured
    if not GEMINI_API_KEY:
        return jsonify({
            "error": "Gemini API key is not configured. Please set GEMINI_API_KEY in your .env file."
        }), 500

    data = request.get_json()

    # Validate request body
    if not data:
        return jsonify({"error": "Invalid request. JSON body required."}), 400

    text = data.get("text", "").strip()
    summary_type = data.get("summary_type", "medium").lower()

    # Validate input text
    if not text:
        return jsonify({"error": "Please provide text to summarize."}), 400

    if len(text) < 50:
        return jsonify({"error": "Text is too short to summarize. Please provide at least 50 characters."}), 400

    # Validate summary type
    if summary_type not in SUMMARY_PROMPTS:
        return jsonify({"error": "Invalid summary type. Choose short, medium, or detailed."}), 400

    try:
        # Build the full prompt for Gemini
        prompt_instruction = SUMMARY_PROMPTS[summary_type]
        full_prompt = f"{prompt_instruction}\n\nText to summarize:\n\n{text}"

        # Call the Gemini API
        model = genai.GenerativeModel("gemini-3.5-flash")
        response = model.generate_content(full_prompt)

        summary = response.text.strip()

        return jsonify({
            "summary": summary,
            "original_word_count": count_words(text),
            "summary_word_count": count_words(summary),
        })

    except Exception as e:
        # Handle Gemini API errors gracefully
        error_message = str(e)
        if "API_KEY_INVALID" in error_message or "API key not valid" in error_message:
            return jsonify({"error": "Invalid Gemini API key. Please check your .env file."}), 401
        return jsonify({"error": f"API error: {error_message}"}), 500


if __name__ == "__main__":
    # Run in debug mode for local development
    app.run(debug=True, port=5000)
