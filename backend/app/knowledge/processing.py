"""Document processing pipeline combining PDF ingestion and text chunking."""

from typing import TypedDict

from app.knowledge.chunking import TextChunk, chunk_document
from app.knowledge.ingestion import (
    EmptyPDFTextError,
    InvalidPDFError,
    extract_text_from_pdf,
)


class ProcessedDocument(TypedDict):
    """Combined document metadata and generated text chunks."""

    filename: str
    page_count: int
    total_characters: int
    chunk_count: int
    chunks: list[TextChunk]


class DocumentProcessingError(RuntimeError):
    """Raised when an unexpected error occurs while processing a document."""


def process_document(
    pdf_bytes: bytes,
    filename: str = "document.pdf",
    chunk_size: int = 1500,
    overlap: int = 250,
) -> ProcessedDocument:
    """Run the full ingestion-to-chunking pipeline for an uploaded PDF.

    Args:
        pdf_bytes: Raw binary contents of the PDF file.
        filename: Original name of the uploaded PDF file.
        chunk_size: Maximum target characters per chunk.
        overlap: Number of characters shared between consecutive chunks.

    Returns:
        A `ProcessedDocument` dictionary containing document metadata
        (`filename`, `page_count`, `total_characters`, `chunk_count`)
        and the list of `TextChunk` items (each preserving `filename`,
        `page_number`, `chunk_index`, `character_count`, and `text`).

    Raises:
        InvalidPDFError: If the bytes are empty, corrupted, or encrypted.
        EmptyPDFTextError: If no extractable text or chunks are produced.
        ValueError: If `filename` or chunking parameters are invalid.
        DocumentProcessingError: If an unexpected failure occurs.
    """
    clean_filename = filename.strip()
    if not clean_filename:
        raise ValueError("Filename must not be empty.")

    try:
        # Step 1: Extract page-wise text from raw PDF bytes in memory.
        extracted_document = extract_text_from_pdf(
            pdf_bytes=pdf_bytes,
            filename=clean_filename,
        )

        # Step 2: Split each extracted page into overlapping, page-aware chunks.
        chunks = chunk_document(
            document=extracted_document,
            chunk_size=chunk_size,
            overlap=overlap,
        )

        if not chunks:
            raise EmptyPDFTextError(
                "No text chunks could be generated from this PDF."
            )

        # Step 3: Return combined metadata and chunks.
        return {
            "filename": extracted_document["filename"],
            "page_count": extracted_document["page_count"],
            "total_characters": extracted_document["total_characters"],
            "chunk_count": len(chunks),
            "chunks": chunks,
        }

    except (InvalidPDFError, EmptyPDFTextError, ValueError):
        # Preserve expected domain and validation errors for callers (e.g., API routes).
        raise
    except Exception as exc:
        raise DocumentProcessingError(
            f"Unexpected error while processing '{clean_filename}'."
        ) from exc

