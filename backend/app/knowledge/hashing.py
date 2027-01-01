"""Content-based hashing utilities for KNOWRA."""

import hashlib


def calculate_document_hash(pdf_bytes: bytes) -> str:
    """Generate a SHA-256 hash for uploaded PDF content."""

    return hashlib.sha256(pdf_bytes).hexdigest()