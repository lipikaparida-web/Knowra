
const API_BASE_URL = "http://127.0.0.1:8000";

// Backend health response
export interface HealthResponse {
  status: string;
  application: string;
  message: string;
}

// AI Tutor request
export interface ChatRequest {
  question: string;
  n_results: number;
}

// Source reference returned by KNOWRA
export interface SourceReference {
  filename: string;
  page_number: number;
  similarity_score: number;
}

// AI Tutor response
export interface ChatResponse {
  answer: string;
  sources: SourceReference[];
  retrieved_chunks: number;
}

// Response returned after PDF document ingestion
export interface DocumentIngestResponse {
  status: string;
  already_exists: boolean;
  filename: string;
  original_filename?: string | null;
  page_count: number;
  total_characters?: number | null;
  chunk_count: number;
  document_hash: string;
}

// Check backend health
export async function checkBackendHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error("Backend connection failed");
  }

  return response.json() as Promise<HealthResponse>;
}

// Send a question to KNOWRA
export async function askKnowra(
  request: ChatRequest
): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/chat/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    throw new Error(
      errorData?.detail || "Unable to get an answer from KNOWRA."
    );
  }

  return response.json() as Promise<ChatResponse>;
}

// Upload and index a PDF document
export async function uploadDocument(
  file: File
): Promise<DocumentIngestResponse> {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/documents/ingest`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    throw new Error(
      errorData?.detail || "Unable to upload and index the document."
    );
  }

  return response.json() as Promise<DocumentIngestResponse>;
}
