
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.knowledge.knowledge_service import ingest_document
from app.knowledge.ingestion import (
    EmptyPDFTextError,
    InvalidPDFError,
)
from app.knowledge.processing import DocumentProcessingError
from app.knowledge.rag import ask_knowra


# Maximum permitted upload size: 20 MB
MAX_PDF_SIZE_BYTES = 20 * 1024 * 1024

ALLOWED_PDF_CONTENT_TYPES = {
    "application/pdf",
    "application/octet-stream",
}


# API response model
class DocumentIngestResponse(BaseModel):
    status: str
    already_exists: bool
    filename: str
    original_filename: str | None = None
    page_count: int
    total_characters: int | None = None
    chunk_count: int
    document_hash: str

class ChatRequest(BaseModel):
    question: str
    n_results: int = 3


class SourceReference(BaseModel):
    filename: str
    page_number: int
    similarity_score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceReference]
    retrieved_chunks: int


# Initialize FastAPI application
app = FastAPI(
    title="KNOWRA API",
    description="Educational Intelligence and Assessment System",
    version="1.0.0",
)


# Enable frontend-backend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Backend health check
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "KNOWRA",
        "message": "Backend is running successfully!",
    }


# PDF document ingestion and indexing
@app.post(
    "/documents/ingest",
    response_model=DocumentIngestResponse,
    summary="Upload and index a PDF document",
    tags=["Knowledge"],
)
async def ingest_uploaded_document(file: UploadFile = File(...)):

    filename = file.filename or ""

    # Validate file extension
    if not filename.lower().endswith(".pdf"):
        await file.close()
        raise HTTPException(
            status_code=400,
            detail="Only PDF files (.pdf) are supported.",
        )

    # Validate content type
    if (
        file.content_type
        and file.content_type not in ALLOWED_PDF_CONTENT_TYPES
    ):
        await file.close()
        raise HTTPException(
            status_code=400,
            detail="Unsupported file content type.",
        )

    # Read uploaded PDF safely
    try:
        pdf_bytes = await file.read(MAX_PDF_SIZE_BYTES + 1)
    finally:
        await file.close()

    # Check for empty upload
    if not pdf_bytes:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty.",
        )

    # Enforce upload size limit
    if len(pdf_bytes) > MAX_PDF_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="File size exceeds the 20 MB upload limit.",
        )

    # Process, embed, and store the document
    try:
        result = ingest_document(
            pdf_bytes=pdf_bytes,
            filename=filename,
        )

        return result

    except InvalidPDFError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        ) from exc

    except EmptyPDFTextError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc

    except DocumentProcessingError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc

    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc

@app.post(
    "/chat/ask",
    response_model=ChatResponse,
    summary="Ask KNOWRA a question",
    tags=["AI Tutor"],
)
def ask_question(request: ChatRequest):

    try:
        result = ask_knowra(
            question=request.question,
            n_results=request.n_results,
        )

        return result

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        ) from exc

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="KNOWRA could not generate an answer. Please try again.",
        ) from exc
