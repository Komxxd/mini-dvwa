import { useState } from "react";

export default function FileUpload() {
  const [file, setFile] = useState(null);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      alert("Please choose a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    setResponse(null);

    try {
      const res = await fetch("http://localhost:3000/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResponse(data);
    } catch (err) {
      setResponse({ error: "Failed to connect to backend" });
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div style={styles.container}>
      {/* Page Header Section */}
      <div style={styles.pageHeader}>
        <div style={styles.pageHeaderContent}>
          <div>
            <h1 style={styles.pageTitle}>File Upload Vulnerability</h1>
            <p style={styles.pageSubtitle}>
              Learn how insecure file upload vulnerabilities work and how to prevent them. 
              Test file uploads to understand the security risks.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content - Two Column Layout */}
      <main style={styles.main}>
        <div style={styles.twoColumnLayout}>
          {/* Left Column - Educational Content */}
          <div style={styles.leftColumn}>
            {/* Educational Section */}
            <div style={styles.educationCard}>
              <div style={styles.educationHeader}>
                <span style={styles.educationIcon}>📚</span>
                <h2 style={styles.educationTitle}>What is File Upload Vulnerability?</h2>
              </div>
              <div style={styles.educationContent}>
                <p style={styles.educationText}>
                  File Upload vulnerabilities occur when web applications allow users to upload files 
                  without proper validation, sanitization, or security controls. Attackers can exploit 
                  these vulnerabilities to upload malicious files such as web shells, scripts, or 
                  executables that can lead to remote code execution, data theft, or server compromise.
                </p>
                <p style={styles.educationText}>
                  Common attack vectors include uploading files with dangerous extensions (like .php, .jsp, .exe), 
                  using path traversal to overwrite system files, or uploading files that exceed size limits 
                  to cause denial of service.
                </p>
              </div>
            </div>

            {/* Code Comparison Section */}
            <div style={styles.codeComparisonCard}>
              <h3 style={styles.sectionTitle}>Unsafe vs Safe Code</h3>
              
              <div style={styles.codeComparison}>
                <div style={styles.codeBlock}>
                  <div style={styles.codeHeader}>
                    <span style={styles.codeBadgeUnsafe}>❌ Unsafe Code</span>
                  </div>
                  <pre style={styles.codePre}>
{`const multer = require('multer');

// ❌ Stores in public directory
const storage = multer.diskStorage({
  destination: './uploads',  // Public folder
  filename: (req, file, cb) => {
    cb(null, file.originalname);  // Keeps original name
  }
});

// ❌ No file type validation
const upload = multer({ storage });

app.post('/api/upload', upload.single('file'), (req, res) => {
  res.json({ 
    fileUrl: \`/uploads/\${req.file.originalname}\`
  });
});`}
                  </pre>
                  <div style={styles.codeExplanation}>
                    <p style={styles.explanationText}>
                      <strong>Problems:</strong>
                    </p>
                    <ul style={styles.problemList}>
                      <li>Files stored in public directory - directly accessible via URL</li>
                      <li>Original filename preserved - path traversal risk (../../../etc/passwd)</li>
                      <li>No file type validation - can upload .php, .exe, .sh scripts</li>
                      <li>No size limits - can cause DoS with large files</li>
                    </ul>
                  </div>
                </div>

                <div style={styles.codeBlock}>
                  <div style={styles.codeHeader}>
                    <span style={styles.codeBadgeSafe}>✅ Safe Code</span>
                  </div>
                  <pre style={styles.codePre}>
{`const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

// ✔ Store in non-public directory
const storage = multer.diskStorage({
  destination: './uploads_safe',  // Not web-accessible
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);  // Random UUID name
  }
});

// ✔ Validate file types
function fileFilter(req, file, cb) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only images allowed'), false);
  }
}

const upload = multer({ 
  storage, 
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }  // 5MB limit
});`}
                  </pre>
                  <div style={styles.codeExplanation}>
                    <p style={styles.explanationText}>
                      <strong>Solutions:</strong>
                    </p>
                    <ul style={styles.solutionList}>
                      <li>Store files outside web root or in non-public directory</li>
                      <li>Rename files with UUID to prevent path traversal and guessing</li>
                      <li>Validate MIME types and file extensions (whitelist approach)</li>
                      <li>Implement file size limits to prevent DoS</li>
                      <li>Scan files with antivirus if handling user uploads</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Prevention Tips */}
            <div style={styles.preventionCard}>
              <div style={styles.preventionHeader}>
                <span style={styles.preventionIcon}>🛡️</span>
                <h3 style={styles.sectionTitle}>How to Prevent File Upload Vulnerabilities</h3>
              </div>
              <div style={styles.preventionContent}>
                <ul style={styles.preventionList}>
                  <li>
                    <strong>Whitelist File Types:</strong> Only allow specific, safe file types (e.g., images: jpg, png, webp). 
                    Never rely solely on file extensions - validate MIME types and file signatures (magic numbers).
                  </li>
                  <li>
                    <strong>Rename Files:</strong> Use random UUIDs or hashes for filenames instead of preserving original names. 
                    This prevents path traversal attacks and makes files harder to guess.
                  </li>
                  <li>
                    <strong>Store Outside Web Root:</strong> Upload files to a directory that is not directly accessible via HTTP. 
                    Serve files through a secure proxy or API endpoint that validates access.
                  </li>
                  <li>
                    <strong>File Size Limits:</strong> Implement reasonable file size limits to prevent denial of service attacks 
                    and excessive storage consumption.
                  </li>
                  <li>
                    <strong>Scan for Malware:</strong> Use antivirus scanning for uploaded files, especially if they will be 
                    stored or processed on the server.
                  </li>
                  <li>
                    <strong>Validate File Content:</strong> Check file signatures (magic numbers) in addition to MIME types, 
                    as MIME types can be spoofed. For images, verify they are valid image files.
                  </li>
                  <li>
                    <strong>Sanitize Filenames:</strong> Remove or escape special characters, path separators, and control 
                    characters from filenames before processing.
                  </li>
                  <li>
                    <strong>Use Content Security Policy:</strong> Implement CSP headers to prevent execution of uploaded scripts 
                    even if they are somehow served.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column - Testing Area */}
          <div style={styles.rightColumn}>
            {/* Upload Card */}
            <div style={styles.inputCard}>
              <div style={styles.inputSection}>
                <label style={styles.label}>Upload File</label>
                
                {/* Drag and Drop Area */}
                <div
                  style={{
                    ...styles.dropZone,
                    borderColor: dragActive ? "rgba(16, 185, 129, 0.4)" : "rgba(255, 255, 255, 0.08)",
                    background: dragActive ? "rgba(16, 185, 129, 0.05)" : "rgba(255, 255, 255, 0.02)"
                  }}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    id="file-input"
                    onChange={handleFileChange}
                    style={styles.hiddenInput}
                    disabled={loading}
                  />
                  
                  {!file ? (
                    <div style={styles.dropZoneContent}>
                      <span style={styles.dropZoneIcon}>📁</span>
                      <p style={styles.dropZoneText}>
                        Drag and drop a file here, or{" "}
                        <label htmlFor="file-input" style={styles.dropZoneLink}>
                          browse
                        </label>
                      </p>
                      <p style={styles.dropZoneHint}>
                        In <strong>Unsafe Mode</strong>: Any file type accepted, stored publicly
                        <br />
                        In <strong>Safe Mode</strong>: Only images (JPEG, PNG, WebP) accepted
                      </p>
                    </div>
                  ) : (
                    <div style={styles.fileInfo}>
                      <div style={styles.fileInfoLeft}>
                        <span style={styles.fileIcon}>📄</span>
                        <div>
                          <p style={styles.fileName}>{file.name}</p>
                          <p style={styles.fileSize}>{formatFileSize(file.size)}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setFile(null)}
                        style={styles.removeButton}
                        disabled={loading}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

                <button 
                  onClick={handleUpload} 
                  onMouseEnter={(e) => {
                    if (!loading && file) {
                      e.currentTarget.style.background = "#e5e5e5";
                      e.currentTarget.style.transform = "translateY(-1px)";
                      e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.2)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!loading && file) {
                      e.currentTarget.style.background = "#ffffff";
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "none";
                    }
                  }}
                  style={{
                    ...styles.button,
                    opacity: loading || !file ? 0.6 : 1,
                    cursor: loading || !file ? "not-allowed" : "pointer"
                  }}
                  disabled={loading || !file}
                >
                  {loading ? "Uploading..." : "Upload File"}
                </button>

                <p style={styles.hint}>
                  💡 <strong>Tip:</strong> Try uploading different file types (images, text files, scripts) to see how 
                  unsafe and safe modes handle them differently.
                </p>
              </div>
            </div>

            {/* Results Card */}
            {response && (
              <div style={styles.resultCard}>
                <div style={styles.resultHeader}>
                  <h3 style={styles.resultTitle}>Response</h3>
                  {response.mode && (
                    <span
                      style={{
                        ...styles.modeBadge,
                        background: response.mode === "unsafe" ? "#ef4444" : "#10b981",
                      }}
                    >
                      {response.mode === "unsafe" ? "Unsafe Mode" : "Safe Mode"}
                    </span>
                  )}
                </div>

                {/* Error Display */}
                {response.error && (
                  <div style={styles.errorBox}>
                    <span style={styles.errorIcon}>⚠️</span>
                    <span style={styles.errorText}>{response.error}</span>
                  </div>
                )}

                {/* Success Display - Unsafe Mode */}
                {!response.error && response.mode === "unsafe" && response.fileUrl && (
                  <div style={styles.resultsSection}>
                    <div style={styles.warningBox}>
                      <span style={styles.warningIcon}>⚠️</span>
                      <span style={styles.warningText}>
                        <strong>File uploaded unsafely!</strong> The file is stored in a public directory 
                        and can be accessed directly via URL. This is dangerous for executable files.
                      </span>
                    </div>
                    <div style={styles.successBox}>
                      <div style={styles.successHeader}>
                        <span style={styles.successIcon}>✅</span>
                        <span style={styles.successTitle}>Upload Successful</span>
                      </div>
                      <div style={styles.successContent}>
                        <p style={styles.successText}>
                          <strong>File URL:</strong>
                        </p>
                        <a
                          href={`http://localhost:3000${response.fileUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          style={styles.fileLink}
                        >
                          {response.fileUrl}
                        </a>
                        <p style={styles.successNote}>
                          ⚠️ This file is publicly accessible and could be executed if it's a script!
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Success Display - Safe Mode */}
                {!response.error && response.mode === "safe" && response.filename && (
                  <div style={styles.resultsSection}>
                    <div style={styles.successBox}>
                      <div style={styles.successHeader}>
                        <span style={styles.successIcon}>✅</span>
                        <span style={styles.successTitle}>Upload Successful</span>
                      </div>
                      <div style={styles.successContent}>
                        <p style={styles.successText}>
                          <strong>Stored filename:</strong> <code style={styles.inlineCode}>{response.filename}</code>
                        </p>
                        <p style={styles.successNote}>
                          ✔️ File was validated, renamed with UUID, and stored in a secure, non-public directory. 
                          Only image files (JPEG, PNG, WebP) are accepted.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Message Display */}
                {!response.error && response.message && (
                  <div style={styles.messageBox}>
                    <span style={styles.messageText}>{response.message}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <p style={styles.footerText}>
            This module demonstrates file upload vulnerabilities for educational purposes. Always implement 
            proper file validation, sanitization, and secure storage in production code.
          </p>
        </div>
      </footer>
    </div>
  );
}

// Professional SaaS dark theme styling
const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "#181818",
    color: "#e5e5e5",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
    padding: "0",
    position: "relative"
  },

  pageHeader: {
    padding: "48px 24px 32px",
    background: "linear-gradient(180deg, #1f1f1f 0%, #181818 100%)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)"
  },

  pageHeaderContent: {
    maxWidth: "1400px",
    margin: "0 auto"
  },

  pageTitle: {
    fontSize: "clamp(32px, 5vw, 48px)",
    fontWeight: "700",
    color: "#ffffff",
    margin: "0 0 12px 0",
    letterSpacing: "-1px",
    lineHeight: "1.2"
  },

  pageSubtitle: {
    fontSize: "16px",
    color: "#9ca3af",
    margin: "0",
    lineHeight: "1.5"
  },

  main: {
    maxWidth: "1400px",
    width: "100%",
    margin: "0 auto",
    padding: "48px 24px",
    flex: 1
  },

  twoColumnLayout: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "32px",
    alignItems: "start"
  },

  leftColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "24px"
  },

  rightColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    position: "sticky",
    top: "80px",
    alignSelf: "start",
    maxHeight: "calc(100vh - 120px)",
    overflowY: "auto"
  },

  educationCard: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)"
  },

  educationHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px"
  },

  educationIcon: {
    fontSize: "24px"
  },

  educationTitle: {
    fontSize: "20px",
    fontWeight: "600",
    color: "#ffffff",
    margin: "0"
  },

  educationContent: {
    marginTop: "8px"
  },

  educationText: {
    fontSize: "14px",
    color: "#9ca3af",
    lineHeight: "1.7",
    margin: "0 0 12px 0"
  },

  codeComparisonCard: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)"
  },

  sectionTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#ffffff",
    margin: "0 0 20px 0"
  },

  codeComparison: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    marginTop: "20px"
  },

  codeBlock: {
    background: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "8px",
    overflow: "hidden"
  },

  codeHeader: {
    padding: "12px 16px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
    display: "flex",
    alignItems: "center"
  },

  codeBadgeUnsafe: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#ef4444",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },

  codeBadgeSafe: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#10b981",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },

  codePre: {
    margin: "0",
    padding: "16px",
    fontSize: "12px",
    fontFamily: "'Courier New', 'Consolas', 'Monaco', monospace",
    color: "#e5e5e5",
    lineHeight: "1.6",
    overflowX: "auto",
    whiteSpace: "pre-wrap"
  },

  codeExplanation: {
    padding: "16px",
    background: "rgba(255, 255, 255, 0.02)",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)"
  },

  explanationText: {
    fontSize: "12px",
    color: "#9ca3af",
    lineHeight: "1.6",
    margin: "0 0 12px 0"
  },

  problemList: {
    margin: "8px 0 0 20px",
    padding: "0",
    color: "#ef4444",
    fontSize: "12px",
    lineHeight: "1.8"
  },

  solutionList: {
    margin: "8px 0 0 20px",
    padding: "0",
    color: "#10b981",
    fontSize: "12px",
    lineHeight: "1.8"
  },

  inlineCode: {
    background: "rgba(255, 255, 255, 0.1)",
    padding: "2px 6px",
    borderRadius: "4px",
    fontFamily: "'Courier New', monospace",
    fontSize: "11px",
    color: "#ffffff"
  },

  preventionCard: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)"
  },

  preventionHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px"
  },

  preventionIcon: {
    fontSize: "20px"
  },

  preventionContent: {
    marginTop: "8px"
  },

  preventionList: {
    margin: "0",
    paddingLeft: "20px",
    color: "#9ca3af",
    fontSize: "13px",
    lineHeight: "1.8"
  },

  inputCard: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)"
  },

  inputSection: {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },

  label: {
    fontSize: "14px",
    color: "#ffffff",
    fontWeight: "600"
  },

  dropZone: {
    border: "2px dashed rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    padding: "32px",
    textAlign: "center",
    transition: "all 0.2s ease",
    cursor: "pointer",
    minHeight: "180px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },

  hiddenInput: {
    display: "none"
  },

  dropZoneContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px"
  },

  dropZoneIcon: {
    fontSize: "48px",
    opacity: 0.6
  },

  dropZoneText: {
    fontSize: "15px",
    color: "#9ca3af",
    margin: "0"
  },

  dropZoneLink: {
    color: "#10b981",
    textDecoration: "underline",
    cursor: "pointer",
    fontWeight: "600"
  },

  dropZoneHint: {
    fontSize: "12px",
    color: "#737373",
    margin: "8px 0 0 0",
    lineHeight: "1.5"
  },

  fileInfo: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    padding: "12px",
    background: "rgba(255, 255, 255, 0.04)",
    borderRadius: "8px"
  },

  fileInfoLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flex: 1,
    minWidth: 0
  },

  fileIcon: {
    fontSize: "24px",
    flexShrink: 0
  },

  fileName: {
    fontSize: "14px",
    color: "#ffffff",
    fontWeight: "500",
    margin: "0 0 4px 0",
    wordBreak: "break-word"
  },

  fileSize: {
    fontSize: "12px",
    color: "#9ca3af",
    margin: "0"
  },

  removeButton: {
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    borderRadius: "6px",
    color: "#ef4444",
    width: "28px",
    height: "28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    fontSize: "16px",
    transition: "all 0.2s ease",
    flexShrink: 0
  },

  button: {
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: "600",
    background: "#ffffff",
    color: "#181818",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    whiteSpace: "nowrap"
  },

  hint: {
    fontSize: "13px",
    color: "#9ca3af",
    margin: "0",
    lineHeight: "1.5"
  },

  resultCard: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)"
  },

  resultHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    paddingBottom: "16px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)"
  },

  resultTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#ffffff",
    margin: "0"
  },

  modeBadge: {
    padding: "6px 14px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
    color: "#ffffff",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },

  errorBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "16px",
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    borderRadius: "8px",
    marginBottom: "16px"
  },

  errorIcon: {
    fontSize: "20px",
    flexShrink: 0
  },

  errorText: {
    color: "#ef4444",
    fontSize: "14px",
    fontWeight: "500"
  },

  warningBox: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    padding: "16px",
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    borderRadius: "8px",
    marginBottom: "16px"
  },

  warningIcon: {
    fontSize: "20px",
    flexShrink: 0
  },

  warningText: {
    color: "#ef4444",
    fontSize: "14px",
    lineHeight: "1.5"
  },

  resultsSection: {
    marginTop: "8px"
  },

  successBox: {
    background: "rgba(16, 185, 129, 0.1)",
    border: "1px solid rgba(16, 185, 129, 0.2)",
    borderRadius: "8px",
    padding: "16px"
  },

  successHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "12px"
  },

  successIcon: {
    fontSize: "18px"
  },

  successTitle: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#10b981"
  },

  successContent: {
    marginTop: "8px"
  },

  successText: {
    fontSize: "13px",
    color: "#9ca3af",
    margin: "0 0 8px 0",
    lineHeight: "1.5"
  },

  successNote: {
    fontSize: "12px",
    color: "#737373",
    margin: "12px 0 0 0",
    lineHeight: "1.5",
    fontStyle: "italic"
  },

  fileLink: {
    display: "block",
    color: "#10b981",
    fontSize: "13px",
    textDecoration: "underline",
    wordBreak: "break-all",
    marginBottom: "8px",
    fontFamily: "'Courier New', monospace"
  },

  messageBox: {
    padding: "16px",
    background: "rgba(255, 255, 255, 0.02)",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.06)"
  },

  messageText: {
    fontSize: "14px",
    color: "#9ca3af",
    lineHeight: "1.5"
  },

  footer: {
    marginTop: "auto",
    padding: "32px 24px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    background: "rgba(0, 0, 0, 0.2)"
  },

  footerContent: {
    maxWidth: "1400px",
    margin: "0 auto"
  },

  footerText: {
    fontSize: "13px",
    color: "#9ca3af",
    textAlign: "center",
    margin: "0",
    lineHeight: "1.6"
  }
};
