import { useState, useRef } from "react";
import { uploadDocument } from "../services/api";

export default function UploadPanel({ onUploaded }) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [currentFile, setCurrentFile] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  async function handleFile(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are accepted.");
      return;
    }
    setUploading(true);
    setError(null);
    setCurrentFile(file.name);

    try {
      const data = await uploadDocument(file);
      onUploaded(data.document_id, data.filename);
    } catch (err) {
      setError(err.response?.data?.detail || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
      setCurrentFile(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }

  if (uploading) {
    return (
      <div className="upload-progress">
        <div className="upload-progress-spinner" />
        <div className="upload-progress-text">Processing your document...</div>
        <div className="upload-progress-filename">{currentFile}</div>
        <div className="upload-progress-text" style={{ marginTop: 8, fontSize: 12, color: "var(--text-muted)" }}>
          Extracting text, generating embeddings — this may take 10–30s
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className={`upload-zone ${dragOver ? "drag-over" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        id="upload-zone"
      >
        <div className="upload-zone-icon">📤</div>
        <div className="upload-zone-text">
          <strong>Drop a PDF here</strong> or click to browse
        </div>
        <div className="upload-zone-hint">Supports any PDF document up to 50MB</div>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          onChange={(e) => handleFile(e.target.files[0])}
          aria-label="Upload PDF file"
        />
      </div>
      {error && (
        <div className="error-toast">
          ⚠️ {error}
          <button className="error-toast-close" onClick={() => setError(null)}>×</button>
        </div>
      )}
    </>
  );
}