import UploadPanel from "./UploadPanel";

export default function HeroScreen({ onUploaded }) {
  return (
    <div className="hero-screen">
      <div className="hero-icon">🧠</div>
      <h1 className="hero-title">Ask your documents anything</h1>
      <p className="hero-subtitle">
        Upload a PDF and get instant, AI-powered answers. DocuMind extracts text,
        builds semantic search, and delivers precise answers from your documents.
      </p>

      <div className="hero-features">
        <div className="hero-feature">
          <div className="hero-feature-icon">📄</div>
          <div className="hero-feature-title">Upload PDF</div>
          <div className="hero-feature-desc">Any document, any size</div>
        </div>
        <div className="hero-feature">
          <div className="hero-feature-icon">🔍</div>
          <div className="hero-feature-title">Vector Search</div>
          <div className="hero-feature-desc">Semantic matching with pgvector</div>
        </div>
        <div className="hero-feature">
          <div className="hero-feature-icon">✨</div>
          <div className="hero-feature-title">AI Answers</div>
          <div className="hero-feature-desc">Powered by Gemini 2.0</div>
        </div>
      </div>

      <UploadPanel onUploaded={onUploaded} />
    </div>
  );
}
