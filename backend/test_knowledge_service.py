from app.knowledge.knowledge_service import ingest_document

# A small test PDF must be used here.
# We'll generate one using PyMuPDF.

import pymupdf

pdf = pymupdf.open()

page = pdf.new_page()
page.insert_text(
    (72, 72),
    "Machine learning is a field of artificial intelligence. "
    "It enables computers to learn patterns from data."
)

pdf_bytes = pdf.tobytes()
pdf.close()

# First upload
print("\n--- FIRST UPLOAD ---")

result_1 = ingest_document(
    pdf_bytes=pdf_bytes,
    filename="machine_learning_test.pdf",
)

print(result_1)

# Second upload with a different filename
print("\n--- SECOND UPLOAD ---")

result_2 = ingest_document(
    pdf_bytes=pdf_bytes,
    filename="machine_learning_copy.pdf",
)

print(result_2)

# Verify duplicate detection
assert result_1["status"] == "indexed"
assert result_2["status"] == "already_exists"

print("\nKNOWRA KNOWLEDGE SERVICE TEST PASSED!")