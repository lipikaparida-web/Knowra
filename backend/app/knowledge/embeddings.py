
"""Embedding generation utilities for KNOWRA."""

from sentence_transformers import SentenceTransformer


MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

# Load the model once and reuse it.
_model = None


def get_embedding_model() -> SentenceTransformer:
    """Load and return the embedding model."""

    global _model

    if _model is None:
        _model = SentenceTransformer(MODEL_NAME)

    return _model


def generate_embeddings(
    texts: list[str],
    batch_size: int = 32,
) -> list[list[float]]:
    """Convert text inputs into numerical embedding vectors."""

    if not texts:
        return []

    if any(not isinstance(text, str) or not text.strip() for text in texts):
        raise ValueError("All inputs must be non-empty strings.")

    if batch_size <= 0:
        raise ValueError("Batch size must be positive.")

    model = get_embedding_model()

    embeddings = model.encode(
        texts,
        batch_size=batch_size,
        show_progress_bar=False,
        convert_to_numpy=True,
        normalize_embeddings=True,
    )

    return embeddings.tolist()
