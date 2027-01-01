
"""Gemini LLM client for KNOWRA."""

import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai


# Load environment variables from backend/.env
BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")


# Configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")


def get_gemini_client() -> genai.Client:
    """Create an authenticated Gemini API client."""

    if not GEMINI_API_KEY:
        raise ValueError(
            "GEMINI_API_KEY is missing. Check your backend .env file."
        )

    return genai.Client(api_key=GEMINI_API_KEY)


def generate_answer(prompt: str) -> str:
    """Generate a text response using Gemini."""

    if not isinstance(prompt, str) or not prompt.strip():
        raise ValueError("Prompt cannot be empty.")

    client = get_gemini_client()

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")

    return response.text.strip()
