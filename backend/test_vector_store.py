
from app.knowledge.embeddings import generate_embeddings
from app.knowledge.vector_store import VectorStore


def test_vector_store():

    texts = [
        "Machine learning enables computers to learn from data.",
        "Deep learning uses artificial neural networks.",
        "The Earth revolves around the Sun.",
    ]

    # Step 1: Generate embeddings.
    embeddings = generate_embeddings(texts)

    # Step 2: Create sample chunks.
    chunks = [
        {
            "filename": "test_knowra.pdf",
            "page_number": index + 1,
            "chunk_index": index,
            "character_count": len(text),
            "text": text,
        }
        for index, text in enumerate(texts)
    ]

    # Step 3: Initialize vector database.
    store = VectorStore()

    # Step 4: Store vectors and text.
    stored_count = store.add_chunks(chunks, embeddings)

    print("Stored chunks:", stored_count)
    print("Total database records:", store.count())

    # Step 5: Search using a new question.
    question = "How do computers learn from experience?"

    query_embedding = generate_embeddings([question])[0]

    results = store.search(
        query_embedding=query_embedding,
        n_results=2,
    )

    print("\nRetrieved results:")

    for result in results:
        print("\nText:", result["text"])
        print("Metadata:", result["metadata"])
        print("Cosine distance:", result["distance"])

    assert stored_count == 3
    assert len(results) == 2

    print("\nKNOWRA vector database test successful!")


if __name__ == "__main__":
    test_vector_store()
