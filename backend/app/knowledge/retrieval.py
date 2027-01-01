
"""Semantic retrieval utilities for KNOWRA."""

from app.knowledge.embeddings import generate_embeddings
from app.knowledge.vector_store import VectorStore


def retrieve_relevant_chunks(
    question: str,
    n_results: int = 3,
) -> list[dict]:
    """Retrieve relevant and unique document chunks."""

    if not isinstance(question, str) or not question.strip():
        raise ValueError("Question cannot be empty.")

    if n_results <= 0:
        raise ValueError("n_results must be positive.")

    query_embedding = generate_embeddings([question])[0]

    vector_store = VectorStore()

    # Retrieve extra results to account for duplicate passages.
    retrieved_chunks = vector_store.search(
        query_embedding=query_embedding,
        n_results=n_results * 3,
    )

    unique_chunks = []
    seen_texts = set()

    for chunk in retrieved_chunks:
        normalized_text = " ".join(chunk["text"].split()).casefold()

        if normalized_text in seen_texts:
            continue

        seen_texts.add(normalized_text)

        chunk["similarity_score"] = round(
            1 - chunk["distance"],
            4,
        )

        unique_chunks.append(chunk)

        if len(unique_chunks) == n_results:
            break

    return unique_chunks
