"""PDF text extraction utilities for KNOWRA's Knowledge module."""

from typing import TypedDict

import pymupdf


class PageText(TypedDict):
    """Extracted text and metadata for a single PDF page."""

    page_number: int
    character_count: int
    text: str


class ExtractedDocument(TypedDict):
    """Structured result returned after reading a PDF from memory."""

    filename: str
    page_count: int
    total_characters: int
    pages: list[PageText]


class InvalidPDFError(ValueError):
    """Raised when the provided bytes are empty, corrupted, encrypted, or not a valid PDF."""


class EmptyPDFTextError(ValueError):
    """Raised when a valid PDF contains no extractable text (e.g., scanned images only)."""


def extract_text_from_pdf(
    pdf_bytes: bytes,
    filename: str = "document.pdf",
) -> ExtractedDocument:
    """Extract text page by page from raw PDF bytes without saving files to disk.

    Args:
        pdf_bytes: Raw binary contents of the uploaded PDF file.
        filename: Original name of the uploaded PDF file.

    Returns:
        A dictionary containing the filename, page count, total character count,
        and a list of page-wise extracted text entries with 1-based page numbers.

    Raises:
        InvalidPDFError: If the bytes are empty, not a valid PDF, or encrypted.
        EmptyPDFTextError: If the PDF has no extractable text across its pages.
    """
    if not pdf_bytes:
        raise InvalidPDFError("The uploaded PDF file is empty.")

    try:
        # `with` guarantees the in-memory PyMuPDF document is closed cleanly.
        # Passing `stream=pdf_bytes` avoids writing the PDF anywhere on disk.
        with pymupdf.open(stream=pdf_bytes, filetype="pdf") as document:
            if document.needs_pass:
                raise InvalidPDFError(
                    "Password-protected PDFs are not supported yet."
                )

            if document.page_count == 0:
                raise InvalidPDFError("The PDF does not contain any pages.")

            pages: list[PageText] = []
            total_characters = 0

            # `enumerate(..., start=1)` produces human-friendly 1-based page numbers.
            for page_number, page in enumerate(document, start=1):
                # Extract plain reading-order text and trim extra outer whitespace.
                raw_text = page.get_text("text")
                page_text = raw_text.strip() if isinstance(raw_text, str) else ""
                char_count = len(page_text)

                pages.append(
                    {
                        "page_number": page_number,
                        "character_count": char_count,
                        "text": page_text,
                    }
                )
                total_characters += char_count

            if total_characters == 0:
                raise EmptyPDFTextError(
                    "No extractable text was found in this PDF. "
                    "It may be blank or contain only scanned images."
                )

            return {
                "filename": filename,
                "page_count": document.page_count,
                "total_characters": total_characters,
                "pages": pages,
            }

    except (InvalidPDFError, EmptyPDFTextError):
        # Re-raise our custom errors unchanged so the API layer maps exact status codes.
        raise
    except (pymupdf.FileDataError, pymupdf.EmptyFileError, RuntimeError) as exc:
        raise InvalidPDFError(
            "The uploaded file could not be read as a valid PDF."
        ) from exc

