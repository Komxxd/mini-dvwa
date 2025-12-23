import { useState } from "react";

export default function ReflectedXSS() {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const examplePayloads = [
    { payload: '<h1>Hello World</h1>', description: 'Basic HTML injection' },
    { payload: '<script>alert("XSS")</script>', description: 'JavaScript execution' },
    { payload: '<img src=x onerror=alert("XSS")>', description: 'Image tag with error handler' },
    { payload: '<svg onload=alert("XSS")>', description: 'SVG with onload event' },
    { payload: '<body onload=alert("XSS")>', description: 'Body tag with onload' },
    { payload: '<iframe src="javascript:alert(\'XSS\')"></iframe>', description: 'Iframe with JavaScript' },
  ];

  const sendRequest = async () => {
    if (!input.trim()) {
      alert("Please enter something");
      return;
    }

    setLoading(true);
    setResponse(null);

    try {
      const res = await fetch(
        `http://localhost:3000/api/xss/reflected?input=${encodeURIComponent(input)}`
      );
      const data = await res.json();
      setResponse(data);
    } catch (err) {
      setResponse({ error: "Failed to connect to backend" });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendRequest();
    }
  };

  const handlePayloadClick = (payload) => {
    setInput(payload.payload);
  };

  return (
    <div style={styles.container}>
      {/* Page Header Section */}
      <div style={styles.pageHeader}>
        <div style={styles.pageHeaderContent}>
          <div>
            <h1 style={styles.pageTitle}>Reflected XSS</h1>
            <p style={styles.pageSubtitle}>
              Learn how Reflected Cross-Site Scripting attacks work. User input is reflected back 
              from the server without proper sanitization, allowing malicious scripts to execute.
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
                <h2 style={styles.educationTitle}>What is Reflected XSS?</h2>
              </div>
              <div style={styles.educationContent}>
                <p style={styles.educationText}>
                  Reflected Cross-Site Scripting (XSS) occurs when user input is immediately 
                  reflected back in the server's response without proper sanitization. The malicious 
                  script is not stored but executed when the page loads, typically through URL 
                  parameters or form submissions.
                </p>
                <p style={styles.educationText}>
                  Attackers can craft URLs containing malicious scripts and trick users into 
                  clicking them, leading to session hijacking, credential theft, or defacement.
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
{`// Server returns raw input
app.get('/api/xss/reflected', (req, res) => {
  const input = req.query.input;
  res.json({ reflected: input });
  // ❌ No sanitization!
});

// Frontend renders raw HTML
<div dangerouslySetInnerHTML={
  { __html: response.reflected }
} />`}
                  </pre>
                  <div style={styles.codeExplanation}>
                    <p style={styles.explanationText}>
                      <strong>Problem:</strong> User input is returned directly without sanitization. 
                      If a user enters <code style={styles.inlineCode}>&lt;script&gt;alert('XSS')&lt;/script&gt;</code>, 
                      it's executed as JavaScript.
                    </p>
                  </div>
                </div>

                <div style={styles.codeBlock}>
                  <div style={styles.codeHeader}>
                    <span style={styles.codeBadgeSafe}>✅ Safe Code</span>
                  </div>
                  <pre style={styles.codePre}>
{`// Server sanitizes input
const sanitizeHtml = require('sanitize-html');

app.get('/api/xss/reflected', (req, res) => {
  const input = req.query.input;
  const safe = sanitizeHtml(input);
  res.json({ reflected: safe });
  // ✔ HTML tags removed/escaped
});

// Frontend renders as text
<pre>{response.reflected}</pre>
// React auto-escapes by default`}
                  </pre>
                  <div style={styles.codeExplanation}>
                    <p style={styles.explanationText}>
                      <strong>Solution:</strong> Use <strong>sanitize-html</strong> to strip dangerous 
                      HTML tags and attributes. React also auto-escapes content by default when not 
                      using <code style={styles.inlineCode}>dangerouslySetInnerHTML</code>.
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
                <h3 style={styles.sectionTitle}>How to Prevent XSS</h3>
              </div>
              <div style={styles.preventionContent}>
                <ul style={styles.preventionList}>
                  <li>
                    <strong>Input Sanitization:</strong> Use libraries like <code style={styles.inlineCode}>sanitize-html</code> 
                    to strip dangerous HTML tags and attributes.
                  </li>
                  <li>
                    <strong>Output Encoding:</strong> Always encode user input when displaying it (HTML entities, URL encoding).
                  </li>
                  <li>
                    <strong>Content Security Policy (CSP):</strong> Implement CSP headers to restrict script execution sources.
                  </li>
                  <li>
                    <strong>Avoid dangerouslySetInnerHTML:</strong> In React, avoid using <code style={styles.inlineCode}>dangerouslySetInnerHTML</code> 
                    with untrusted data.
                  </li>
                  <li>
                    <strong>Input Validation:</strong> Validate and whitelist allowed characters and patterns.
                  </li>
                  <li>
                    <strong>Use Framework Features:</strong> Modern frameworks (React, Vue, Angular) auto-escape by default.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column - Testing Area */}
          <div style={styles.rightColumn}>
            {/* Input Card */}
            <div style={styles.inputCard}>
              <div style={styles.inputSection}>
                <label style={styles.label}>Enter XSS Payload</label>
                <div style={styles.inputContainer}>
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                    }}
                    placeholder='Try: <script>alert("XSS")</script>'
                    style={styles.input}
                    disabled={loading}
                  />
                  <button 
                    onClick={sendRequest} 
                    onMouseEnter={(e) => {
                      if (!loading) {
                        e.currentTarget.style.background = "#e5e5e5";
                        e.currentTarget.style.transform = "translateY(-1px)";
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.2)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!loading) {
                        e.currentTarget.style.background = "#ffffff";
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "none";
                      }
                    }}
                    style={{
                      ...styles.button,
                      opacity: loading ? 0.6 : 1,
                      cursor: loading ? "not-allowed" : "pointer"
                    }}
                    disabled={loading}
                  >
                    {loading ? "Sending..." : "Send"}
                  </button>
                </div>
                <p style={styles.hint}>
                  💡 <strong>Tip:</strong> Click any payload from the left to auto-fill, or enter your own. 
                  In unsafe mode, malicious scripts will execute.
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

                {/* SAFE MODE Output */}
                {response.mode === "safe" && response.reflected && (
                  <div style={styles.outputSection}>
                    <div style={styles.outputHeader}>
                      <span style={styles.outputIcon}>🛡️</span>
                      <span style={styles.outputLabel}>Output (Sanitized)</span>
                    </div>
                    <div style={styles.safeOutputBox}>
                      <pre style={styles.safeOutput}>{response.reflected}</pre>
                    </div>
                    <p style={styles.safeNote}>
                      ✓ HTML tags and scripts have been removed/escaped. Safe to display.
                    </p>
                  </div>
                )}

                {/* UNSAFE MODE Output */}
                {response.mode === "unsafe" && response.reflected && (
                  <div style={styles.outputSection}>
                    <div style={styles.outputHeader}>
                      <span style={styles.warningIcon}>⚠️</span>
                      <span style={styles.outputLabel}>Output (Raw HTML - Dangerous)</span>
                    </div>
                    <div style={styles.dangerousBox}>
                      <div
                        dangerouslySetInnerHTML={{ __html: response.reflected }}
                        style={styles.dangerousContent}
                      />
                    </div>
                    <p style={styles.dangerousNote}>
                      ⚠️ This content is rendered as raw HTML. If you see an alert or other script execution, 
                      the XSS attack was successful!
                    </p>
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
            This module demonstrates Reflected XSS vulnerabilities for educational purposes. 
            Always sanitize user input in production applications.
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

  inlineCode: {
    background: "rgba(255, 255, 255, 0.1)",
    padding: "2px 6px",
    borderRadius: "4px",
    fontFamily: "'Courier New', monospace",
    fontSize: "11px",
    color: "#ffffff"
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
    gap: "12px",
    alignItems: "stretch"
  },

  input: {
    flex: 1,
    padding: "12px 16px",
    fontSize: "15px",
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    color: "#ffffff",
    fontFamily: "inherit",
    transition: "all 0.2s ease"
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

  outputSection: {
    marginTop: "16px"
  },

  outputHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "12px"
  },

  outputIcon: {
    fontSize: "18px"
  },

  warningIcon: {
    fontSize: "18px"
  },

  outputLabel: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#ffffff"
  },

  safeOutputBox: {
    background: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(16, 185, 129, 0.2)",
    borderRadius: "8px",
    overflow: "hidden"
  },

  safeOutput: {
    margin: "0",
    padding: "16px",
    fontSize: "13px",
    fontFamily: "'Courier New', 'Consolas', 'Monaco', monospace",
    color: "#10b981",
    lineHeight: "1.6",
    overflowX: "auto",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word"
  },

  safeNote: {
    fontSize: "12px",
    color: "#10b981",
    margin: "12px 0 0 0",
    lineHeight: "1.5"
  },

  dangerousBox: {
    padding: "20px",
    border: "2px dashed rgba(239, 68, 68, 0.5)",
    background: "rgba(239, 68, 68, 0.05)",
    borderRadius: "8px",
    minHeight: "50px"
  },

  dangerousContent: {
    color: "#ffffff"
  },

  dangerousNote: {
    fontSize: "12px",
    color: "#ef4444",
    margin: "12px 0 0 0",
    lineHeight: "1.5",
    fontWeight: "500"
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
