"""Document registry for tracking uploaded documents."""

import sqlite3
from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parents[2]
DATABASE_PATH = BACKEND_DIR / "data" / "knowra.db"


def initialize_registry() -> None:
    """Create the document registry table if it doesn't exist."""

    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)

    with sqlite3.connect(DATABASE_PATH) as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS documents (
                document_hash TEXT PRIMARY KEY,
                filename TEXT NOT NULL,
                page_count INTEGER NOT NULL,
                chunk_count INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)


def get_document(document_hash: str) -> dict | None:
    """Find a previously uploaded document using its hash."""

    with sqlite3.connect(DATABASE_PATH) as connection:
        connection.row_factory = sqlite3.Row

        result = connection.execute(
            "SELECT * FROM documents WHERE document_hash = ?",
            (document_hash,)
        ).fetchone()

    return dict(result) if result else None


def register_document(
    document_hash: str,
    filename: str,
    page_count: int,
    chunk_count: int,
) -> None:
    """Insert or update a document in the registry."""

    with sqlite3.connect(DATABASE_PATH) as connection:
        connection.execute(
            """
            INSERT INTO documents (
                document_hash,
                filename,
                page_count,
                chunk_count
            )
            VALUES (?, ?, ?, ?)
            ON CONFLICT(document_hash)
            DO UPDATE SET
                filename = excluded.filename,
                page_count = excluded.page_count,
                chunk_count = excluded.chunk_count,
                created_at = CURRENT_TIMESTAMP
            """,
            (document_hash, filename, page_count, chunk_count),
        )