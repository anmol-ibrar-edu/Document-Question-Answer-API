import { useState, useCallback } from "react";
import "./App.css";
import Sidebar from "./components/Sidebar";
import HeroScreen from "./components/HeroScreen";
import UploadPanel from "./components/UploadPanel";
import QueryPanel from "./components/QueryPanel";

export default function App() {
  const [documentId, setDocumentId] = useState(null);
  const [filename, setFilename] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  const handleUploaded = useCallback((id, name) => {
    setDocumentId(id);
    setFilename(name);
    setShowUpload(false);
    setRefreshTrigger((p) => p + 1);
  }, []);

  function handleSelectDoc(id, name) {
    setDocumentId(id);
    setFilename(name);
    setShowUpload(false);
  }

  function handleNewUpload() {
    setDocumentId(null);
    setFilename(null);
    setShowUpload(true);
    setSidebarOpen(false);
  }

  const showHero = !documentId && !showUpload;
  const showUploadScreen = !documentId && showUpload;
  const showChat = !!documentId;

  return (
    <div className="app-layout">
      <Sidebar
        activeDocId={documentId}
        onSelectDoc={handleSelectDoc}
        onNewUpload={handleNewUpload}
        refreshTrigger={refreshTrigger}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main-content">
        <div className="top-bar">
          <button
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>
          <div className="top-bar-title">
            {filename ? (
              <>
                📄 <span className="top-bar-filename">{filename}</span>
              </>
            ) : (
              "DocuMind — AI Document Q&A"
            )}
          </div>
          <div />
        </div>

        {showHero && <HeroScreen onUploaded={handleUploaded} />}

        {showUploadScreen && (
          <div className="hero-screen">
            <div className="hero-icon">📤</div>
            <h1 className="hero-title">Upload a new document</h1>
            <p className="hero-subtitle">
              Choose a PDF file to upload. We'll extract the text and prepare it for Q&A.
            </p>
            <UploadPanel onUploaded={handleUploaded} />
          </div>
        )}

        {showChat && (
          <QueryPanel documentId={documentId} filename={filename} />
        )}
      </main>
    </div>
  );
}