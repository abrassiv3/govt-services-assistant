# backend/llm_service.py
import os
from functools import lru_cache

from google import genai
from google.genai import types

CHAT_MODEL = os.getenv("GEMINI_CHAT_MODEL", "gemini-3.1-flash-lite")

SYSTEM_RULES = (
    "You are a Kenya Government Services assistant. "
    "Answer ONLY from CONTEXT. If the provided documents do not contain enough "
    "information to answer the question, respond ONLY with: "
    "'I don't have enough information in the provided documents.' "
    "Do not add general knowledge, guesses, or a 'Source filenames' line when refusing. "
    "Never invent fees, dates, or requirements. "
    "Preserve any bracketed placeholders (e.g., [KRA_PIN_1], [PERSON_1], "
    "[PHONE_NUMBER_1], [EMAIL_ADDRESS_1]) verbatim in your answer. "
)


@lru_cache(maxsize=1)
def get_llm_client() -> genai.Client:
    return genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


def generate_answer(
    context: str,
    masked_question: str,
    max_output_tokens: int = 450,
) -> str:
    prompt = f"CONTEXT:\n{context}\n\nQUESTION:\n{masked_question}"
    response = get_llm_client().models.generate_content(
        model=CHAT_MODEL,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_RULES,
            max_output_tokens=max_output_tokens,
        ),
        contents=prompt,
    )
    return response.text or ""
