
from typing import TypedDict

from app.knowledge.ingestion import ExtractedDocument


class TextChunk(TypedDict):
    """A text segment with its original document information."""

    filename: str
    page_number: int
    chunk_index: int
    character_count: int
    text: str


def split_text(
    text: str,
    chunk_size: int = 1000,
    overlap: int = 150,
) -> list[str]:
    """
    Split text into overlapping chunks.

    Args:
        text: Original extracted page text.
        chunk_size: Maximum target characters per chunk.
        overlap: Number of characters shared between chunks.

    Returns:
        A list of text chunks.
    """

    if chunk_size <= 0:
        raise ValueError("Chunk size must be positive.")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError(
            "Overlap must be non-negative and smaller than chunk size."
        )

    text = text.strip()

    if not text:
        return []

    chunks = []
    start = 0
    text_length = len(text)

    while start < text_length:

        end = min(start + chunk_size, text_length)

        # Prefer ending at a whitespace boundary.
        if end < text_length:
            boundary = text.rfind(" ", start, end)

            if boundary > start + int(chunk_size * 0.7):
                end = boundary

        chunk = text[start:end].strip()

        if chunk:
            chunks.append(chunk)

        if end >= text_length:
            break

        # Move forward while retaining overlapping context.
        next_start = max(start + 1, end - overlap)

        start = next_start

    return chunks


def chunk_document(
    document: ExtractedDocument,
    chunk_size: int = 1500,
    overlap: int = 250,
) -> list[TextChunk]:
    """
    Split an extracted PDF document into page-aware chunks.
    """

    all_chunks: list[TextChunk] = []
    chunk_index = 0

    for page in document["pages"]:

        page_chunks = split_text(
            text=page["text"],
            chunk_size=chunk_size,
            overlap=overlap,
        )

        for chunk in page_chunks:

            all_chunks.append(
                {
                    "filename": document["filename"],
                    "page_number": page["page_number"],
                    "chunk_index": chunk_index,
                    "character_count": len(chunk),
                    "text": chunk,
                }
            )

            chunk_index += 1

    return all_chunks
