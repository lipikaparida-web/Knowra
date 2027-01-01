import pymupdf

from app.knowledge.ingestion import EmptyPDFTextError, InvalidPDFError
from app.knowledge.processing import process_document


def _build_pdf(pages_text: list[str]) -> bytes:
    """Create an in-memory PDF with one page per entry in `pages_text`."""
    with pymupdf.open() as document:
        for text in pages_text:
            page = document.new_page()
            if text:
                page.insert_text((72, 72), text)
        return document.tobytes()


def test_process_document():
    pdf_bytes = _build_pdf(
        [
            "Page one introduces KNOWRA's PDF ingestion and modular processing pipeline.",
            "Page two covers overlapping text chunking while preserving page numbers.",
        ]
    )

    result = process_document(
        pdf_bytes=pdf_bytes,
        filename="knowra_guide.pdf",
        chunk_size=50,
        overlap=10,
    )

    assert result["filename"] == "knowra_guide.pdf"
    assert result["page_count"] == 2
    assert result["total_characters"] > 0
    assert result["chunk_count"] == len(result["chunks"])
    assert result["chunk_count"] >= 2

    # Verify every chunk preserves all required fields and sequential indices.
    for expected_index, chunk in enumerate(result["chunks"]):
        assert chunk["filename"] == "knowra_guide.pdf"
        assert chunk["page_number"] in (1, 2)
        assert chunk["chunk_index"] == expected_index
        assert chunk["character_count"] == len(chunk["text"])
        assert chunk["text"]

    print("Processing pipeline successful!")
    print("Filename:", result["filename"])
    print("Page count:", result["page_count"])
    print("Total characters:", result["total_characters"])
    print("Chunk count:", result["chunk_count"])


def test_process_document_errors():
    # Invalid PDF bytes should raise InvalidPDFError.
    try:
        process_document(b"not a valid pdf", filename="broken.pdf")
        raise AssertionError("Expected InvalidPDFError for corrupted PDF bytes")
    except InvalidPDFError:
        print("InvalidPDFError handled correctly!")

    # Blank PDF with no extractable text should raise EmptyPDFTextError.
    blank_pdf = _build_pdf([""])
    try:
        process_document(blank_pdf, filename="blank.pdf")
        raise AssertionError("Expected EmptyPDFTextError for blank PDF")
    except EmptyPDFTextError:
        print("EmptyPDFTextError handled correctly!")

    # Invalid chunk size should raise ValueError.
    valid_pdf = _build_pdf(["Sample text for chunk validation."])
    try:
        process_document(valid_pdf, filename="sample.pdf", chunk_size=0)
        raise AssertionError("Expected ValueError for chunk_size=0")
    except ValueError:
        print("ValueError for invalid chunk_size handled correctly!")


if __name__ == "__main__":
    test_process_document()
    test_process_document_errors()

