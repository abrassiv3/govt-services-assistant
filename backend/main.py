# main.py
from contextlib import asynccontextmanager

from fastapi import FastAPI
from pydantic import BaseModel

from backend.chat_service import answer_query
from backend.pii_guard import get_pii_guard


@asynccontextmanager
async def lifespan(app: FastAPI):
    get_pii_guard()
    yield


app = FastAPI(lifespan=lifespan)


class ChatRequest(BaseModel):
    message: str
    language: str = "en"


@app.post("/api/chat")
def chat(req: ChatRequest):
    return answer_query(raw_question=req.message)