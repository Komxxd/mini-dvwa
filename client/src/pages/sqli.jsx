import { useState } from "react";

export default function SQLi() {
  const [userId, setUserId] = useState("");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [selectedPayload, setSelectedPayload] = useState(null);
  const [copiedPayload, setCopiedPayload] = useState(null);

  const payloads = [
    {
      name: "Basic Injection - Always True",
      payload: "1 OR 1=1",
      description: "Makes the WHERE condition always true, returning all users instead of a single id.",
      explanation:
        "The OR 1=1 makes the WHERE clause always evaluate to true, so every row in the users table is returned."
    },
    {
      name: "Always True from Zero",
      payload: "0 OR 1=1",
      description: "Another always-true condition that returns all users, even if id 0 does not exist.",
      explanation:
        "id = 0 matches nothing, but OR 1=1 is still always true, so all rows from the users table are returned."
    },
    {
      name: "Using Column Name",
      payload: "1 OR id > 0",
      description: "Uses the id column explicitly to fetch all users with a positive id.",
      explanation:
        "Because all seeded users have id > 0, the condition id = 1 OR id > 0 matches every user in the table."
    },
    {
      name: "UNION with Users Table",
      payload: "1 UNION SELECT id, name, email FROM users",
      description: "Combines the original query with another SELECT from the same users table.",
      explanation:
        "The vulnerable query has three columns, so UNION SELECT id, name, email FROM users matches that shape and returns combined results."
    },
    {
      name: "UNION with Comments Table",
      payload: "1 UNION SELECT id, text, NULL FROM comments",
      description: "Pulls data from the comments table and merges it into the result set.",
      explanation:
        "The users query returns three columns, so UNION SELECT id, text, NULL FROM comments builds three columns from the comments table to satisfy SQLite."
    }
  ];

  const handleSearch = async () => {
    if (!userId.trim()) {
      alert("Please enter a user ID");
      return;
    }

    setLoading(true);
    setResponse(null);
    setShowExplanation(false);

    try {
      const res = await fetch(
        `http://localhost:3000/api/sqli?userId=${encodeURIComponent(userId)}`
      );

      const data = await res.json();
      setResponse(data);
      
      // Auto-show explanation if payload matches
      const matchedPayload = payloads.find(p => p.payload === userId.trim());
      if (matchedPayload) {
        setSelectedPayload(matchedPayload);
        setShowExplanation(true);
      }
    } catch (err) {
      setResponse({ error: "Failed to connect to backend" });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handlePayloadClick = (payload) => {
    setUserId(payload.payload);
    setSelectedPayload(payload);
  };

  const handleCopyPayload = async (payload, index) => {
    try {
      await navigator.clipboard.writeText(payload.payload);
      setCopiedPayload(index);
      setTimeout(() => setCopiedPayload(null), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = payload.payload;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopiedPayload(index);
      setTimeout(() => setCopiedPayload(null), 2000);
    }
  };

  return (
    <div style={styles.container}>
      {/* Page Header Section */}
      <div style={styles.pageHeader}>
        <div style={styles.pageHeaderContent}>
          <div>
            <h1 style={styles.pageTitle}>SQL Injection</h1>
            <p style={styles.pageSubtitle}>
              Learn how SQL injection attacks work and how to prevent them. Test various payloads to understand the vulnerability.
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
                <h2 style={styles.educationTitle}>What is SQL Injection?</h2>
              </div>
              <div style={styles.educationContent}>
                <p style={styles.educationText}>
                  SQL Injection is a code injection technique that exploits security vulnerabilities in an application's database layer. 
                  Attackers can manipulate SQL queries by injecting malicious SQL code through user input, potentially gaining unauthorized 
                  access to sensitive data, modifying database contents, or even executing administrative operations.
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
{`const userId = req.query.userId;
const query = \`SELECT * FROM users 
WHERE id = \${userId}\`;

db.all(query, (err, rows) => {
  // User input directly concatenated
  // Vulnerable to SQL injection!
});`}
                  </pre>
                  <div style={styles.codeExplanation}>
                    <p style={styles.explanationText}>
                      <strong>Problem:</strong> User input is directly inserted into the SQL query string. 
                      If a user enters <code style={styles.inlineCode}>1 OR 1=1</code>, the query becomes:
                    </p>
                    <pre style={styles.exampleQuery}>
{`SELECT * FROM users WHERE id = 1 OR 1=1`}
                    </pre>
                    <p style={styles.explanationText}>
                      This makes the WHERE clause always true, returning ALL users instead of just one.
                    </p>
                  </div>
                </div>

                <div style={styles.codeBlock}>
                  <div style={styles.codeHeader}>
                    <span style={styles.codeBadgeSafe}>✅ Safe Code</span>
                  </div>
                  <pre style={styles.codePre}>
{`const userId = req.query.userId;
const query = \`SELECT * FROM users 
WHERE id = ?\`;

db.all(query, [userId], (err, rows) => {
  // Using parameterized queries
  // Input is safely escaped
});`}
                  </pre>
                  <div style={styles.codeExplanation}>
                    <p style={styles.explanationText}>
                      <strong>Solution:</strong> Use <strong>prepared statements</strong> with placeholders (<code style={styles.inlineCode}>?</code>). 
                      The database treats the user input as data, not as SQL code.
                    </p>
                    <p style={styles.explanationText}>
                      Even if a user enters <code style={styles.inlineCode}>1 OR 1=1</code>, it's treated as a literal string 
                      and the query will look for a user with id = "1 OR 1=1" (which doesn't exist).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payload Library */}
            <div style={styles.payloadCard}>
              <div style={styles.payloadHeader}>
                <span style={styles.payloadIcon}>🎯</span>
                <h3 style={styles.sectionTitle}>SQL Injection Payloads</h3>
                <p style={styles.payloadSubtitle}>Click to use, or copy to clipboard. These only work in <strong>Unsafe Mode</strong>.</p>
              </div>
              
              <div style={styles.payloadList}>
                {payloads.map((payload, index) => (
                  <div
                    key={index}
                    style={styles.payloadItem}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.12)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.06)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.04)";
                    }}
                  >
                    <div style={styles.payloadItemHeader}>
                      <div style={styles.payloadItemTitle}>
                        <span style={styles.payloadNumber}>#{index + 1}</span>
                        <span style={styles.payloadName}>{payload.name}</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyPayload(payload, index);
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "rgba(255, 255, 255, 0.12)";
                          e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
                          e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
                        }}
                        style={{
                          ...styles.copyButton,
                          background: copiedPayload === index ? "rgba(16, 185, 129, 0.2)" : "rgba(255, 255, 255, 0.08)",
                          borderColor: copiedPayload === index ? "rgba(16, 185, 129, 0.3)" : "rgba(255, 255, 255, 0.1)",
                          color: copiedPayload === index ? "#10b981" : "#ffffff"
                        }}
                        title="Copy payload"
                      >
                        {copiedPayload === index ? "✓ Copied" : "📋 Copy"}
                      </button>
                    </div>
                    <div 
                      style={styles.payloadCodeBox}
                      onClick={() => handlePayloadClick(payload)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "rgba(16, 185, 129, 0.3)";
                        e.currentTarget.style.background = "rgba(0, 0, 0, 0.4)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.06)";
                        e.currentTarget.style.background = "rgba(0, 0, 0, 0.3)";
                      }}
                    >
                      <code style={styles.payloadCode}>{payload.payload}</code>
                    </div>
                    <p style={styles.payloadDescription}>{payload.description}</p>
                    <div style={styles.payloadExplanation}>
                      <strong>How it works:</strong> {payload.explanation}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Prevention Tips */}
            <div style={styles.preventionCard}>
              <div style={styles.preventionHeader}>
                <span style={styles.preventionIcon}>🛡️</span>
                <h3 style={styles.sectionTitle}>How to Prevent SQL Injection</h3>
              </div>
              <div style={styles.preventionContent}>
                <ul style={styles.preventionList}>
                  <li>
                    <strong>Use Prepared Statements:</strong> Always use parameterized queries with placeholders (?) instead of string concatenation.
                  </li>
                  <li>
                    <strong>Input Validation:</strong> Validate and sanitize all user inputs before using them in queries.
                  </li>
                  <li>
                    <strong>Least Privilege:</strong> Database users should have only the minimum permissions necessary.
                  </li>
                  <li>
                    <strong>Error Handling:</strong> Don't expose database errors to users - they can reveal sensitive information.
                  </li>
                
                  <li>
                    <strong>Regular Updates:</strong> Keep your database and application frameworks updated with security patches.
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
                <label style={styles.label}>User ID</label>
                <div style={styles.inputContainer}>
                  <input
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    onKeyPress={handleKeyPress}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                    }}
                    placeholder="Enter User ID or select a payload"
                    style={styles.input}
                    disabled={loading}
                  />
                  <button 
                    onClick={handleSearch} 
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
                    {loading ? "Searching..." : "Search"}
                  </button>
                </div>
                <p style={styles.hint}>
                  💡 <strong>Tip:</strong> Click any payload from the left to auto-fill, or enter your own. In unsafe mode, malicious SQL can be injected.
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

                {/* Payload Explanation */}
                {showExplanation && selectedPayload && (
                  <div style={styles.explanationBox}>
                    <div style={styles.explanationHeader}>
                      <span style={styles.explanationIcon}>💡</span>
                      <span style={styles.explanationTitle}>Why This Payload Works</span>
                    </div>
                    <div style={styles.explanationContent}>
                      <p style={styles.explanationText}>
                        <strong>Payload:</strong> <code style={styles.inlineCode}>{selectedPayload.payload}</code>
                      </p>
                      <p style={styles.explanationText}>
                        <strong>How it works:</strong> {selectedPayload.explanation}
                      </p>
                      {response.mode === "safe" && (
                        <div style={styles.safeModeNote}>
                          <span style={styles.safeModeIcon}>🛡️</span>
                          <span>This payload was blocked because the system is in Safe Mode using prepared statements.</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Error Display */}
                {response.error && (
                  <div style={styles.errorBox}>
                    <span style={styles.errorIcon}>⚠️</span>
                    <span style={styles.errorText}>{response.error}</span>
                  </div>
                )}

                {/* Results Display */}
                {!response.error && response.result && response.result.length > 0 && (
                  <div style={styles.resultsSection}>
                    <div style={styles.resultsHeader}>
                      <span style={styles.resultsLabel}>
                        {response.result.length === 1 ? "User Found" : "Users Found"}
                      </span>
                      <span style={styles.resultsCount}>({response.result.length})</span>
                    </div>
                    {response.mode === "unsafe" && response.result.length > 1 && (
                      <div style={styles.warningBox}>
                        <span style={styles.warningIcon}>⚠️</span>
                        <span style={styles.warningText}>
                          <strong>SQL Injection Detected!</strong> The query returned multiple users, indicating the injection was successful.
                        </span>
                      </div>
                    )}
                    <div style={styles.jsonContainer}>
                      <pre style={styles.jsonPre}>
                        {JSON.stringify(response.result, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Empty Results */}
                {!response.error && response.result && response.result.length === 0 && (
                  <div style={styles.emptyBox}>
                    <span style={styles.emptyText}>No users found</span>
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
            This module demonstrates SQL injection vulnerabilities for educational purposes. Always use prepared statements in production code.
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
    margin: "0"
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

  exampleQuery: {
    margin: "8px 0",
    padding: "10px",
    background: "rgba(0, 0, 0, 0.3)",
    borderRadius: "6px",
    fontFamily: "'Courier New', monospace",
    fontSize: "11px",
    color: "#ef4444",
    overflowX: "auto"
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
    maxHeight: "600px",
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

  payloadItemHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px"
  },

  payloadItemTitle: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flex: 1
  },

  payloadNumber: {
    fontSize: "11px",
    color: "#9ca3af",
    padding: "2px 6px",
    background: "rgba(255, 255, 255, 0.06)",
    borderRadius: "4px",
    fontWeight: "600"
  },

  payloadName: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#ffffff"
  },

  copyButton: {
    padding: "4px 10px",
    fontSize: "11px",
    background: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "6px",
    color: "#ffffff",
    cursor: "pointer",
    transition: "all 0.2s ease",
    whiteSpace: "nowrap",
    fontWeight: "500"
  },

  payloadCodeBox: {
    background: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "6px",
    padding: "10px",
    marginBottom: "10px",
    cursor: "pointer",
    transition: "all 0.2s ease"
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
    margin: "0 0 8px 0",
    lineHeight: "1.5"
  },

  payloadExplanation: {
    fontSize: "11px",
    color: "#737373",
    lineHeight: "1.5",
    fontStyle: "italic"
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

  explanationBox: {
    background: "rgba(16, 185, 129, 0.1)",
    border: "1px solid rgba(16, 185, 129, 0.2)",
    borderRadius: "8px",
    padding: "16px",
    marginBottom: "20px"
  },

  explanationHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "12px"
  },

  explanationIcon: {
    fontSize: "18px"
  },

  explanationTitle: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#10b981"
  },

  explanationContent: {
    marginTop: "8px"
  },

  safeModeNote: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginTop: "12px",
    padding: "10px",
    background: "rgba(16, 185, 129, 0.1)",
    borderRadius: "6px",
    fontSize: "12px",
    color: "#10b981"
  },

  safeModeIcon: {
    fontSize: "14px"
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
    alignItems: "center",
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

  resultsHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "16px"
  },

  resultsLabel: {
    fontSize: "14px",
    color: "#ffffff",
    fontWeight: "600"
  },

  resultsCount: {
    fontSize: "13px",
    color: "#9ca3af",
    padding: "2px 8px",
    background: "rgba(255, 255, 255, 0.06)",
    borderRadius: "4px"
  },

  jsonContainer: {
    background: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "8px",
    overflow: "hidden"
  },

  jsonPre: {
    margin: "0",
    padding: "16px",
    fontSize: "12px",
    fontFamily: "'Courier New', 'Consolas', 'Monaco', monospace",
    color: "#10b981",
    lineHeight: "1.6",
    overflowX: "auto",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    maxHeight: "400px",
    overflowY: "auto"
  },

  emptyBox: {
    padding: "24px",
    textAlign: "center",
    background: "rgba(255, 255, 255, 0.02)",
    borderRadius: "8px",
    border: "1px dashed rgba(255, 255, 255, 0.1)"
  },

  emptyText: {
    color: "#9ca3af",
    fontSize: "14px"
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
