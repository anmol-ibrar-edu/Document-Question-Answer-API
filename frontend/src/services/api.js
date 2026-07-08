import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";
const API_KEY = import.meta.env.VITE_API_KEY || "";

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "X-API-Key": API_KEY,
  },
});

export async function uploadDocument(file) {
  const form = new FormData();
  form.append("file", file);
  const res = await api.post("/api/documents/upload", form);
  return res.data;
}

export async function listDocuments() {
  const res = await api.get("/api/documents/");
  return res.data;
}

export async function deleteDocument(documentId) {
  const res = await api.delete(`/api/documents/${documentId}`);
  return res.data;
}

export async function askQuestion(documentId, question) {
  const res = await api.post(
    "/api/query/ask",
    { document_id: documentId, question },
    { headers: { "Content-Type": "application/json" } }
  );
  return res.data;
}

export default api;
