
"""Main document ingestion service for KNOWRA."""

from app.knowledge.hashing import calculate_document_hash
from app.knowledge.document_registry import (
    get_document,
    register_document,
)
from app.knowledge.processing import process_document
from app.knowledge.embeddings import generate_embeddings
from app.knowledge.vector_store import VectorStore


def ingest_document(
    pdf_bytes: bytes,
    filename: str,
) -> dict:
    """Process, embed and store a new PDF document."""

    document_hash = calculate_document_hash(pdf_bytes)

    existing_document = get_document(document_hash)

    if existing_document:
        return {
            "status": "already_exists",
            "already_exists": True,
            "filename": filename,
            "original_filename": existing_document["filename"],
            "page_count": existing_document["page_count"],
            "chunk_count": existing_document["chunk_count"],
            "document_hash": document_hash,
        }

    processed_document = process_document(
        pdf_bytes=pdf_bytes,
        filename=filename,
    )

    chunks = processed_document["chunks"]

    chunk_texts = [chunk["text"] for chunk in chunks]
    embeddings = generate_embeddings(chunk_texts)

    vector_store = VectorStore()

    stored_count = vector_store.add_chunks(
        chunks=chunks,
        embeddings=embeddings,
        document_hash=document_hash,
    )

    register_document(
        document_hash=document_hash,
        filename=filename,
        page_count=processed_document["page_count"],
        chunk_count=stored_count,
    )

    return {
        "status": "indexed",
        "already_exists": False,
        "filename": filename,
        "page_count": processed_document["page_count"],
        "total_characters": processed_document["total_characters"],
        "chunk_count": stored_count,
        "document_hash": document_hash,
    }


def reindex_document(
    pdf_bytes: bytes,
    filename: str,
) -> dict:
    """Re-index an existing document using current processing settings."""

    # Step 1: Identify the existing document.
    document_hash = calculate_document_hash(pdf_bytes)
    existing_document = get_document(document_hash)

    if not existing_document:
        raise ValueError(
            "Document does not exist. Upload it before re-indexing."
        )

    # Step 2: Process using the latest chunking configuration.
    processed_document = process_document(
        pdf_bytes=pdf_bytes,
        filename=filename,
    )

    chunks = processed_document["chunks"]

    if not chunks:
        raise ValueError("Re-indexing produced no chunks.")

    # Step 3: Generate embeddings before changing the index.
    chunk_texts = [chunk["text"] for chunk in chunks]
    embeddings = generate_embeddings(chunk_texts)

    # Step 4: Store new chunks and update matching IDs.
    vector_store = VectorStore()

    stored_count = vector_store.add_chunks(
        chunks=chunks,
        embeddings=embeddings,
        document_hash=document_hash,
    )

    # Step 5: Update the registry.
    register_document(
        document_hash=document_hash,
        filename=filename,
        page_count=processed_document["page_count"],
        chunk_count=stored_count,
    )

    # Step 6: Remove obsolete chunks.
    keep_ids = [
        (
            f"{document_hash}_page_{chunk['page_number']}"
            f"_chunk_{chunk['chunk_index']}"
        )
        for chunk in chunks
    ]

    vector_store.delete_obsolete_chunks(
        document_hash=document_hash,
        keep_ids=keep_ids,
    )

    return {
        "status": "reindexed",
        "filename": filename,
        "page_count": processed_document["page_count"],
        "total_characters": processed_document["total_characters"],
        "chunk_count": stored_count,
        "document_hash": document_hash,
        "previous_chunk_count": existing_document["chunk_count"],
    }
