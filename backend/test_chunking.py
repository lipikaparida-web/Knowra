
from app.knowledge.chunking import split_text, chunk_document


def test_split_text():
    text = "A" * 2500

    chunks = split_text(
        text,
        chunk_size=1000,
        overlap=150,
    )

    assert len(chunks) == 3

    print("Total chunks:", len(chunks))
    print("Chunk lengths:", [len(c) for c in chunks])


def test_chunk_document():

    document = {
        "filename": "biology.pdf",
        "page_count": 2,
        "total_characters": 1200,
        "pages": [
            {
                "page_number": 1,
                "character_count": 800,
                "text": "A" * 800,
            },
            {
                "page_number": 2,
                "character_count": 400,
                "text": "B" * 400,
            },
        ],
    }

    chunks = chunk_document(document)

    assert len(chunks) == 2
    assert chunks[0]["page_number"] == 1
    assert chunks[1]["page_number"] == 2

    print("Document chunking successful!")
    print("Total chunks:", len(chunks))


if __name__ == "__main__":
    test_split_text()
    test_chunk_document()
