
"""ChromaDB vector storage utilities for KNOWRA."""

from pathlib import Path

import chromadb

from app.knowledge.chunking import TextChunk


# Store the database inside the backend directory.
BACKEND_DIR = Path(__file__).resolve().parents[2]
CHROMA_PATH = BACKEND_DIR / "data" / "chroma"

COLLECTION_NAME = "knowra_documents"


class VectorStore:
    """Manage persistent vector storage and semantic retrieval."""

    def __init__(self):
        """Initialize ChromaDB and create the KNOWRA collection."""

        self.client = chromadb.PersistentClient(
            path=str(CHROMA_PATH)
        )

        self.collection = self.client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )

    def add_chunks(
        self,
        chunks: list[TextChunk],
        embeddings: list[list[float]],
        document_hash: str,
    ) -> int:
        """Store text chunks, their embeddings and metadata."""

        if len(chunks) != len(embeddings):
            raise ValueError(
                "Number of chunks and embeddings must match."
            )

        if not chunks:
            return 0

        ids = []
        documents = []
        metadatas = []

        for chunk, embedding in zip(chunks, embeddings):

            if not chunk["text"].strip():
                raise ValueError("Chunk text cannot be empty.")

            if len(embedding) != 384:
                raise ValueError(
                    "Expected 384-dimensional embeddings."
                )

            if not all(
                isinstance(value, (int, float))
                for value in embedding
            ):
                raise ValueError("Embedding values must be numeric.")

            chunk_id = (
                f"{document_hash}_page_{chunk['page_number']}"
                f"_chunk_{chunk['chunk_index']}"
            )

            ids.append(chunk_id)
            documents.append(chunk["text"])

            metadatas.append(
                {
                    "filename": chunk["filename"],
                    "document_hash": document_hash,
                    "page_number": chunk["page_number"],
                    "chunk_index": chunk["chunk_index"],
                    "character_count": chunk["character_count"],
                }
            )

        # Upsert inserts new records or updates existing IDs.
        self.collection.upsert(
            ids=ids,
            embeddings=embeddings,
            documents=documents,
            metadatas=metadatas,
        )

        return len(ids)

    def search(
        self,
        query_embedding: list[float],
        n_results: int = 3,
    ) -> list[dict]:
        """Retrieve the most semantically similar text chunks."""

        if len(query_embedding) != 384:
            raise ValueError(
                "Query embedding must contain 384 dimensions."
            )

        if n_results <= 0:
            raise ValueError("n_results must be positive.")

        total_records = self.collection.count()

        if total_records == 0:
            return []

        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=min(n_results, total_records),
            include=[
                "documents",
                "metadatas",
                "distances",
            ],
        )

        retrieved_chunks = []

        for index, document in enumerate(results["documents"][0]):
            retrieved_chunks.append(
                {
                    "text": document,
                    "metadata": results["metadatas"][0][index],
                    "distance": results["distances"][0][index],
                }
            )

        return retrieved_chunks

    def delete_document(self, document_hash: str) -> None:
        """Delete all chunks belonging to a specific document."""

        if not document_hash or not isinstance(document_hash, str):
            raise ValueError("Document hash must be a non-empty string.")

        existing_records = self.collection.get()

        document_chunk_ids = [
            chunk_id
            for chunk_id in existing_records["ids"]
            if chunk_id.startswith(f"{document_hash}_page_")
        ]

        if document_chunk_ids:
            self.collection.delete(ids=document_chunk_ids)

    def delete_obsolete_chunks(
        self,
        document_hash: str,
        keep_ids: list[str],
    ) -> None:
        """Delete old document chunks not present in the new index."""

        if not document_hash or not isinstance(document_hash, str):
            raise ValueError("Document hash must be a non-empty string.")

        existing_records = self.collection.get()

        obsolete_ids = [
            chunk_id
            for chunk_id in existing_records["ids"]
            if (
                chunk_id.startswith(f"{document_hash}_page_")
                and chunk_id not in keep_ids
            )
        ]

        if obsolete_ids:
            self.collection.delete(ids=obsolete_ids)

    def count(self) -> int:
        """Return the number of stored chunks."""

        return self.collection.count()
