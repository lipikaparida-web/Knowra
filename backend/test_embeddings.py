
from app.knowledge.embeddings import generate_embeddings


def test_embeddings():

    texts = [
        "Machine learning enables computers to learn from data.",
        "Deep learning uses neural networks.",
        "The Earth revolves around the Sun.",
    ]

    vectors = generate_embeddings(texts)

    assert len(vectors) == 3
    assert len(vectors[0]) == 384

    print("Embedding generation successful!")
    print("Number of vectors:", len(vectors))
    print("Vector dimensions:", len(vectors[0]))
    print("First five values:", vectors[0][:5])


if __name__ == "__main__":
    test_embeddings()
