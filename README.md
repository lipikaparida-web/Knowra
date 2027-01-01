
# KNOWRA — Your Personal AI Learning Companion

An AI-powered educational platform that transforms uploaded study materials into an interactive, source-aware learning experience using Retrieval-Augmented Generation (RAG).

KNOWRA helps students understand complex concepts, explore their study materials through natural-language questions, and evaluate the structure of AI-generated responses.

---

## Overview

Traditional study materials often require students to search through lengthy documents to find specific information. KNOWRA addresses this by allowing students to upload PDF documents and interact with their contents through an AI-powered tutor.

Instead of relying solely on the language model's pretrained knowledge, KNOWRA retrieves relevant passages from uploaded documents and uses them as context for generating responses.

## Features

### 1. Knowledge Base
- Upload PDF study materials.
- Validate file type and file size.
- Extract and process document content.
- Split documents into manageable text chunks.
- Generate embeddings and store them in a vector database.
- Detect duplicate documents using document hashing.
- Preserve uploaded document metadata in browser storage.

### 2. AI Tutor
- Ask natural-language questions about uploaded materials.
- Retrieve semantically relevant document chunks.
- Generate contextual answers using Google Gemini.
- Display source filenames and page references.
- Render formatted Markdown responses.

### 3. Assessment Lab
- Interactive multiple-choice questions.
- Instant answer evaluation.
- Explanations for correct answers.
- Live score tracking and quiz reset.

Note: The current Assessment Lab uses predefined sample questions.

### 4. AI Quality Audit
- Automatically evaluate successful AI Tutor responses.
- Check whether an answer was generated.
- Check whether relevant sources were retrieved.
- Check for citation presence.
- Check source metadata traceability.
- Calculate a structural check score.
- Categorise responses as Passed or Needs Review.

The current audit system uses rule-based structural checks. It does not independently verify factual correctness or semantic grounding.

---

## System Architecture

```mermaid
flowchart TD
    A[Student] --> B[React Frontend]
    B --> C[FastAPI Backend]

    C --> D[PDF Ingestion]
    D --> E[Text Extraction]
    E --> F[Text Chunking]
    F --> G[Embedding Generation]
    G --> H[ChromaDB]

    C --> I[Question Processing]
    I --> J[Semantic Retrieval]
    H --> J
    J --> K[Retrieved Context]
    K --> L[Google Gemini]
    L --> M[Grounded Response]
    M --> B

    B --> N[AI Quality Audit]
    N --> O[Rule-based Checks]
    O --> P[Browser Storage]
```

## RAG Pipeline

KNOWRA follows a Retrieval-Augmented Generation workflow.

1. **Document ingestion:** Students upload PDF documents through the frontend.
2. **Text extraction:** The backend extracts text and page information.
3. **Chunking:** Extracted text is divided into smaller overlapping chunks.
4. **Embedding generation:** Text chunks are converted into vector representations.
5. **Vector storage:** Embeddings and metadata are stored in ChromaDB.
6. **Query processing:** A student's question is converted into a retrieval query.
7. **Semantic retrieval:** Relevant document chunks are retrieved from the vector database.
8. **Contextual generation:** Retrieved content is supplied to Google Gemini.
9. **Response generation:** The generated answer is returned with source references.

The current document chunking configuration uses approximately 1,500 characters per chunk with 250 characters of overlap.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Language Model | Google Gemini |
| Vector Database | ChromaDB |
| Document Registry | SQLite |
| Document Processing | PDF extraction and text chunking |
| Embeddings | Sentence-transformer-based embeddings |
| Frontend Markdown | React Markdown, Remark GFM |
| Version Control | Git, GitHub |

---

## Project Structure

```text
Knowra/
│
├── backend/
│   └── app/
│       ├── main.py
│       │
│       └── knowledge/
│           ├── chunking.py
│           ├── document_registry.py
│           ├── embeddings.py
│           ├── hashing.py
│           ├── ingestion.py
│           ├── knowledge_service.py
│           ├── llm.py
│           ├── processing.py
│           ├── rag.py
│           ├── retrieval.py
│           └── vector_store.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   │
│   └── package.json
│
├── docs/
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.12
- Node.js and npm
- Git
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/lipikaparida-web/Knowra.git
cd Knowra
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your environment variables using the backend environment configuration.

Add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend runs at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite development server will display the local frontend URL, typically:

`http://localhost:5173`

### 4. Production Build

To build the frontend:

```bash
npm run build
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| POST | `/documents/ingest` | Upload and index a PDF |
| POST | `/chat/ask` | Ask a question using the RAG pipeline |

Interactive API documentation is available through FastAPI Swagger UI at `/docs`.

---

## Current Limitations

- The Assessment Lab currently uses predefined sample questions.
- AI Quality Audit performs structural checks, not independent factual verification.
- Audit records are stored in browser local storage.
- Uploaded document display metadata is stored in browser local storage; the document registry itself is maintained by the backend.
- The Knowledge Base does not yet reconstruct its complete document list from a backend listing endpoint.
- Retrieval quality can vary depending on document structure, chunking and query relevance.

---

## Future Improvements

- Dynamic quiz generation from uploaded study materials.
- Backend-powered document library synchronisation.
- More advanced retrieval strategies, including hybrid search and reranking.
- Semantic evaluation of answer faithfulness and citation correctness.
- Persistent audit history using a backend database.
- User authentication and individual learning profiles.
- Deployment and production monitoring.

---

## Learning Outcomes

This project explores practical implementation of:

- Retrieval-Augmented Generation.
- Semantic search and vector databases.
- Document ingestion and preprocessing.
- Text chunking and embeddings.
- Large Language Model integration.
- API development with FastAPI.
- React and TypeScript application development.
- Rule-based AI response evaluation.

---

## Author

**Lipika Parida**

BS Applied AI & Data Science  
Indian Institute of Technology Jodhpur

GitHub: [lipikaparida-web](https://github.com/lipikaparida-web)

---

*KNOWRA — Making learning more interactive, contextual and accessible.*
