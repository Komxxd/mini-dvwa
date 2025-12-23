import { useState, useEffect } from "react";

export default function StoredXSS() {
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([]);
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const examplePayloads = [
    { payload: '<img src=x onerror=alert("XSS")>', description: 'Image tag with error handler' },
    { payload: '<script>alert("Stored XSS")</script>', description: 'JavaScript execution' },
    { payload: '<svg onload=alert("XSS")>', description: 'SVG with onload event' },
    { payload: '<iframe src="javascript:alert(\'XSS\')"></iframe>', description: 'Iframe with JavaScript' },
    { payload: '<body onload=alert("XSS")>', description: 'Body tag with onload' },
    { payload: '<input onfocus=alert("XSS") autofocus>', description: 'Input with autofocus' },
  ];

  // Fetch comments from backend
  const loadComments = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/api/xss/comments");
      const data = await res.json();

      setMode(data.mode);
      setComments(data.comments || []);
    } catch (err) {
      console.error("Error fetching comments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
    
    // Add spinner animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Add a new comment
  const submitComment = async () => {
    if (!comment.trim()) {
      alert("Please enter a comment");
      return;
    }

    setSubmitting(true);
    try {
      await fetch("http://localhost:3000/api/xss/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: comment }),
      });

      setComment("");
      await loadComments(); // reload comments
    } catch (err) {
      alert("Failed to submit comment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      submitComment();
    }
  };

  const handlePayloadClick = (payload) => {
    setComment(payload.payload);
  };

  return (
    <div style={styles.container}>
      {/* Page Header Section */}
      <div style={styles.pageHeader}>
        <div style={styles.pageHeaderContent}>
          <div>
            <h1 style={styles.pageTitle}>Stored XSS</h1>
            <p style={styles.pageSubtitle}>
              Learn how Stored Cross-Site Scripting attacks work. Malicious scripts are saved 
              in the database and executed every time the content is displayed to users.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main style={styles.main}>
        <div style={styles.twoColumnLayout}>
          {/* Left Column - Educational Content */}
          <div style={styles.leftColumn}>
            {/* Educational Section */}
            <div style={styles.educationCard}>
              <div style={styles.educationHeader}>
                <span style={styles.educationIcon}>📚</span>
                <h2 style={styles.educationTitle}>What is Stored XSS?</h2>
              </div>
              <div style={styles.educationContent}>
                <p style={styles.educationText}>
                  Stored Cross-Site Scripting (XSS) occurs when malicious scripts are permanently 
                  stored in a database and executed whenever the stored content is retrieved and 
                  displayed. Unlike Reflected XSS, the payload persists in the system.
                </p>
                <p style={styles.educationText}>
                  This vulnerability is particularly dangerous because it affects all users who 
                  view the malicious content, not just the one who submitted it. Common targets 
                  include comment systems, forums, and user profiles.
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
{`// Server stores raw input
app.post('/api/xss/comments', (req, res) => {
  const text = req.body.text;
  db.run('INSERT INTO comments (text) VALUES (?)', 
    [text], // ❌ No sanitization!
  );
});

// Frontend renders raw HTML
{comments.map(c => (
  <div dangerouslySetInnerHTML={
    { __html: c.text }
  } />
))}`}
                  </pre>
                  <div style={styles.codeExplanation}>
                    <p style={styles.explanationText}>
                      <strong>Problem:</strong> User input is stored and displayed without sanitization. 
                      Malicious scripts persist in the database and execute for every user viewing the content.
                    </p>
                  </div>
                </div>

                <div style={styles.codeBlock}>
                  <div style={styles.codeHeader}>
                    <span style={styles.codeBadgeSafe}>✅ Safe Code</span>
                  </div>
                  <pre style={styles.codePre}>
{`// Server sanitizes before storing
const sanitizeHtml = require('sanitize-html');

app.post('/api/xss/comments', (req, res) => {
  let text = req.body.text;
  text = sanitizeHtml(text); // ✔ Sanitize!
  db.run('INSERT INTO comments (text) VALUES (?)', 
    [text]
  );
});

// Frontend renders as text
{comments.map(c => (
  <pre>{c.text}</pre>
))}`}
                  </pre>
                  <div style={styles.codeExplanation}>
                    <p style={styles.explanationText}>
                      <strong>Solution:</strong> Sanitize input <strong>before</strong> storing in the database. 
                      Also sanitize when retrieving to prevent stored attacks. React auto-escapes by default.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Example Payloads */}
            <div style={styles.payloadCard}>
              <div style={styles.payloadHeader}>
                <span style={styles.payloadIcon}>🎯</span>
                <h3 style={styles.sectionTitle}>Example Payloads</h3>
                <p style={styles.payloadSubtitle}>Click to use. These only work in <strong>Unsafe Mode</strong>.</p>
              </div>
              
              <div style={styles.payloadList}>
                {examplePayloads.map((example, index) => (
                  <div
                    key={index}
                    style={styles.payloadItem}
                    onClick={() => handlePayloadClick(example)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.12)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                      e.currentTarget.style.cursor = "pointer";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.06)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.04)";
                    }}
                  >
                    <div style={styles.payloadCodeBox}>
                      <code style={styles.payloadCode}>{example.payload}</code>
                    </div>
                    <p style={styles.payloadDescription}>{example.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Prevention Tips */}
            <div style={styles.preventionCard}>
              <div style={styles.preventionHeader}>
                <span style={styles.preventionIcon}>🛡️</span>
                <h3 style={styles.sectionTitle}>How to Prevent Stored XSS</h3>
              </div>
              <div style={styles.preventionContent}>
                <ul style={styles.preventionList}>
                  <li>
                    <strong>Sanitize on Input:</strong> Always sanitize user input before storing it in the database.
                  </li>
                  <li>
                    <strong>Sanitize on Output:</strong> Also sanitize when retrieving data, as a defense-in-depth measure.
                  </li>
                  <li>
                    <strong>Content Security Policy:</strong> Implement CSP headers to restrict script execution sources.
                  </li>
                  <li>
                    <strong>Use Whitelisting:</strong> Only allow specific HTML tags and attributes that are safe.
                  </li>
                  <li>
                    <strong>Avoid dangerouslySetInnerHTML:</strong> In React, avoid using it with untrusted data.
                  </li>
                  <li>
                    <strong>Regular Audits:</strong> Periodically review stored content for malicious scripts.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column - Comment System */}
          <div style={styles.rightColumn}>
            {/* Comment Input Card */}
            <div style={styles.inputCard}>
              <div style={styles.inputSection}>
                <label style={styles.label}>Add a Comment</label>
                <div style={styles.inputContainer}>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyPress={handleKeyPress}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                    }}
                    placeholder='Try: <img src=x onerror=alert("XSS")>'
                    style={styles.textarea}
                    disabled={submitting}
                    rows={4}
                  />
                </div>
                <div style={styles.buttonContainer}>
                  <button 
                    onClick={submitComment} 
                    onMouseEnter={(e) => {
                      if (!submitting) {
                        e.currentTarget.style.background = "#e5e5e5";
                        e.currentTarget.style.transform = "translateY(-1px)";
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.2)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!submitting) {
                        e.currentTarget.style.background = "#ffffff";
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "none";
                      }
                    }}
                    style={{
                      ...styles.button,
                      opacity: submitting ? 0.6 : 1,
                      cursor: submitting ? "not-allowed" : "pointer"
                    }}
                    disabled={submitting}
                  >
                    {submitting ? "Submitting..." : "Add Comment"}
                  </button>
                </div>
                <p style={styles.hint}>
                  💡 <strong>Tip:</strong> Click any payload from the left to auto-fill. Press Ctrl+Enter (Cmd+Enter on Mac) to submit.
                </p>
              </div>
            </div>

            {/* Comments Display Card */}
            <div style={styles.commentsCard}>
              <div style={styles.commentsHeader}>
                <h3 style={styles.commentsTitle}>Comments</h3>
                <span style={styles.commentsCount}>({comments.length})</span>
              </div>

              {loading ? (
                <div style={styles.loadingBox}>
                  <div style={styles.loadingSpinner}></div>
                  <p style={styles.loadingText}>Loading comments...</p>
                </div>
              ) : comments.length === 0 ? (
                <div style={styles.emptyBox}>
                  <span style={styles.emptyIcon}>💬</span>
                  <p style={styles.emptyText}>No comments yet. Be the first to comment!</p>
                </div>
              ) : (
                <div style={styles.commentsContainer}>
                  {comments.map((c) => (
                    <div key={c.id} style={styles.commentBox}>
                      <div style={styles.commentHeader}>
                        <span style={styles.commentId}>#{c.id}</span>
                        {mode === "unsafe" && (
                          <span style={styles.warningBadge}>⚠️ Unsafe</span>
                        )}
                      </div>
                      {mode === "unsafe" ? (
                        <div
                          dangerouslySetInnerHTML={{ __html: c.text }}
                          style={styles.dangerousContent}
                        />
                      ) : (
                        <div style={styles.safeContentBox}>
                          <pre style={styles.safeContent}>{c.text}</pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <p style={styles.footerText}>
            This module demonstrates Stored XSS vulnerabilities for educational purposes. 
            Always sanitize user input before storing in production applications.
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

  payloadCard: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)"
  },

  payloadHeader: {
    marginBottom: "20px"
  },

  payloadIcon: {
    fontSize: "20px",
    marginRight: "8px"
  },

  payloadSubtitle: {
    fontSize: "13px",
    color: "#9ca3af",
    margin: "8px 0 0 0",
    lineHeight: "1.5"
  },

  payloadList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    maxHeight: "400px",
    overflowY: "auto",
    paddingRight: "8px"
  },

  payloadItem: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "8px",
    padding: "16px",
    transition: "all 0.2s ease"
  },

  payloadCodeBox: {
    background: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "6px",
    padding: "10px",
    marginBottom: "10px"
  },

  payloadCode: {
    fontFamily: "'Courier New', monospace",
    fontSize: "12px",
    color: "#10b981",
    wordBreak: "break-all",
    display: "block"
  },

  payloadDescription: {
    fontSize: "12px",
    color: "#9ca3af",
    margin: "0",
    lineHeight: "1.5"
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

  inputContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },

  textarea: {
    width: "100%",
    padding: "12px 16px",
    fontSize: "15px",
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    color: "#ffffff",
    fontFamily: "inherit",
    transition: "all 0.2s ease",
    resize: "vertical",
    minHeight: "100px"
  },

  buttonContainer: {
    display: "flex",
    justifyContent: "flex-end"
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

  commentsCard: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)"
  },

  commentsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    paddingBottom: "16px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)"
  },

  commentsTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#ffffff",
    margin: "0"
  },

  commentsCount: {
    fontSize: "13px",
    color: "#9ca3af",
    padding: "4px 10px",
    background: "rgba(255, 255, 255, 0.06)",
    borderRadius: "6px"
  },

  loadingBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 20px",
    gap: "16px"
  },

  loadingSpinner: {
    width: "32px",
    height: "32px",
    border: "3px solid rgba(255, 255, 255, 0.1)",
    borderTop: "3px solid #ffffff",
    borderRadius: "50%",
    animation: "spin 1s linear infinite"
  },

  loadingText: {
    color: "#9ca3af",
    fontSize: "14px",
    margin: "0"
  },

  emptyBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 20px",
    textAlign: "center"
  },

  emptyIcon: {
    fontSize: "48px",
    marginBottom: "12px"
  },

  emptyText: {
    color: "#9ca3af",
    fontSize: "14px",
    margin: "0"
  },

  commentsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },

  commentBox: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "8px",
    padding: "16px",
    transition: "all 0.2s ease"
  },

  commentHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
    paddingBottom: "12px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)"
  },

  commentId: {
    fontSize: "12px",
    color: "#9ca3af",
    fontWeight: "600"
  },

  warningBadge: {
    fontSize: "11px",
    color: "#ef4444",
    fontWeight: "600",
    padding: "4px 8px",
    background: "rgba(239, 68, 68, 0.1)",
    borderRadius: "4px"
  },

  dangerousContent: {
    color: "#ffffff",
    lineHeight: "1.6",
    wordBreak: "break-word"
  },

  safeContentBox: {
    background: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(16, 185, 129, 0.2)",
    borderRadius: "6px",
    overflow: "hidden"
  },

  safeContent: {
    margin: "0",
    padding: "12px",
    fontSize: "13px",
    fontFamily: "'Courier New', 'Consolas', 'Monaco', monospace",
    color: "#10b981",
    lineHeight: "1.6",
    overflowX: "auto",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word"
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
