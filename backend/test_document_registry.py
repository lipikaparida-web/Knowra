from app.knowledge.document_registry import (
    initialize_registry,
    get_document,
    register_document,
)

# Create the database table
initialize_registry()

# Sample document details
document_hash = "test_hash_123"
filename = "machine_learning.pdf"

# Check whether the document already exists
existing_document = get_document(document_hash)

print("Before registration:", existing_document)

# Register the document
if existing_document is None:
    register_document(
        document_hash=document_hash,
        filename=filename,
        page_count=416,
        chunk_count=500,
    )

# Check again
existing_document = get_document(document_hash)

print("After registration:", existing_document)