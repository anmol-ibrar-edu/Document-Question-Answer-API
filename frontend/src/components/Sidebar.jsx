import { useState, useEffect } from "react";
import { listDocuments, deleteDocument } from "../services/api";

export default function Sidebar({
  activeDocId,
  onSelectDoc,
  onNewUpload,
  refreshTrigger,
  isOpen,
  onClose,
}) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocs();
  }, [refreshTrigger]);

  async function fetchDocs() {
    setLoading(true);
    try {
      const docs = await listDocuments();
      setDocuments(docs);
    } catch {
      // silently fail — sidebar will show empty
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(e, docId) {
    e.stopPropagation();
    if (!confirm("Delete this document and all its data?")) return;
    try {
      await deleteDocument(docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      if (activeDocId === docId) onSelectDoc(null, null);
    } catch {
      // ignore
    }
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? "show" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">📄</div>
          <span className="sidebar-brand">DocuMind</span>
        </div>

        <button className="sidebar-new-btn" onClick={onNewUpload} id="new-upload-btn">
          <span>＋</span> Upload New PDF
        </button>

        <div className="sidebar-docs-label">Your Documents</div>

        <div className="sidebar-docs">
          {loading ? (
            <div className="sidebar-empty">
              <div className="sidebar-empty-icon">⏳</div>
              Loading documents...
            </div>
          ) : documents.length === 0 ? (
            <div className="sidebar-empty">
              <div className="sidebar-empty-icon">📁</div>
              No documents yet.
              <br />
              Upload a PDF to get started!
            </div>
          ) : (
            documents.map((doc) => (
              <div
                key={doc.id}
                className={`doc-item ${activeDocId === doc.id ? "active" : ""}`}
                onClick={() => {
                  onSelectDoc(doc.id, doc.filename);
                  onClose();
                }}
                id={`doc-${doc.id}`}
              >
                <div className="doc-item-icon">📑</div>
                <div className="doc-item-info">
                  <div className="doc-item-name" title={doc.filename}>
                    {doc.filename}
                  </div>
                  <div className="doc-item-meta">{formatDate(doc.created_at)}</div>
                </div>
                <button
                  className="doc-item-delete"
                  onClick={(e) => handleDelete(e, doc.id)}
                  title="Delete document"
                  aria-label={`Delete ${doc.filename}`}
                >
                  🗑
                </button>
              </div>
            ))
          )}
        </div>
      </aside>
    </>
  );
}
