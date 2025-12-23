import { useState, useEffect } from "react";

export default function AdminMode() {
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isToggling, setIsToggling] = useState(false);
  const [databaseData, setDatabaseData] = useState(null);
  const [loadingDatabase, setLoadingDatabase] = useState(false);
  const [resettingDatabase, setResettingDatabase] = useState(false);
  const [showDatabase, setShowDatabase] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Add spin animation
  useEffect(() => {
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

  // Fetch current mode when page loads
  const loadMode = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/admin");
      const data = await res.json();
      setMode(data.secure ? "safe" : "unsafe");
    } catch (err) {
      console.error("Failed to fetch mode");
    }
    setLoading(false);
  };

  useEffect(() => {
    loadMode();
  }, []);

  // Toggle mode
  const toggleMode = async () => {
    setIsToggling(true);
    const newMode = mode === "safe" ? false : true;

    try {
      const res = await fetch("http://localhost:3000/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secure: newMode }),
      });

      if (!res.ok) {
        const errorText = await res.text().catch(() => "Unknown error");
        console.error("Server error:", res.status, errorText);
        alert(`Failed to toggle mode: Server returned ${res.status}`);
        return;
      }

      const data = await res.json();

      if (data && typeof data.secure === 'boolean') {
        setMode(data.secure ? "safe" : "unsafe");
        console.log("Mode toggled successfully:", data.secure ? "safe" : "unsafe");
      } else {
        console.error("Invalid response format:", data);
        alert("Failed to toggle mode: Invalid response from server");
      }
    } catch (err) {
      console.error("Toggle error:", err);
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        alert("Failed to toggle mode: Cannot connect to server. Is the backend running?");
      } else {
        alert(`Failed to toggle mode: ${err.message || "Unknown error"}`);
      }
    } finally {
      setIsToggling(false);
    }
  };

  // Load database data
  const loadDatabase = async () => {
    setLoadingDatabase(true);
    try {
      const res = await fetch("http://localhost:3000/api/admin/database");
      
      // Check if response is JSON
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        alert("Failed to load database: Server returned non-JSON response. Check server logs.");
        return;
      }
      
      const data = await res.json();
      if (data.success) {
        setDatabaseData(data.tables);
        setShowDatabase(true);
      } else {
        alert("Failed to load database: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Failed to load database:", err);
      if (err.message && err.message.includes("JSON")) {
        alert("Failed to load database: Server returned invalid JSON. Check server logs.");
      } else {
        alert("Failed to load database: " + err.message);
      }
    } finally {
      setLoadingDatabase(false);
    }
  };

  // Reset database
  const handleResetDatabase = async () => {
    if (!window.confirm("Are you sure you want to reset the database? This will delete all comments and restore default users. This action cannot be undone.")) {
      return;
    }

    setResettingDatabase(true);
    setResetSuccess(false);
    
    try {
      const res = await fetch("http://localhost:3000/api/admin/reset-database", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      // Check if response is JSON
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        alert("Failed to reset database: Server returned non-JSON response. Check server logs.");
        return;
      }

      const data = await res.json();
      
      if (data.success) {
        setResetSuccess(true);
        // Reload database if it's currently shown
        if (showDatabase) {
          await loadDatabase();
        }
        setTimeout(() => setResetSuccess(false), 3000);
      } else {
        alert("Failed to reset database: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Failed to reset database:", err);
      if (err.message && err.message.includes("JSON")) {
        alert("Failed to reset database: Server returned invalid JSON. Check server logs.");
      } else {
        alert("Failed to reset database: " + err.message);
      }
    } finally {
      setResettingDatabase(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingBox}>
          <div style={styles.loadingSpinner}></div>
          <p style={styles.loadingText}>Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Page Header Section */}
      <div style={styles.pageHeader}>
        <div style={styles.pageHeaderContent}>
          <div>
            <h1 style={styles.pageTitle}>Settings</h1>
            <p style={styles.pageSubtitle}>
              Manage security mode, database, and system configuration
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main style={styles.main}>
        {/* Security Mode Section */}
        <div style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Security Mode</h2>
              <p style={styles.sectionDescription}>
                Toggle between secure and vulnerable configurations for all modules
              </p>
            </div>
            <span
              style={{
                ...styles.statusBadge,
                background: mode === "unsafe" ? "#ef4444" : "#10b981",
                color: "#ffffff"
              }}
            >
              {mode === "unsafe" ? "Unsafe" : "Safe"}
            </span>
          </div>

          <div style={styles.sectionContent}>
            {mode === "unsafe" ? (
              <div style={styles.statusMessageBox}>
                <div style={styles.warningIcon}>⚠️</div>
                <div>
                  <p style={styles.warningText}>
                    System is running in unsafe mode
                  </p>
                  <p style={styles.infoText}>
                    All vulnerability modules will demonstrate exploitable security flaws.
                    This mode is intended for educational purposes only.
                  </p>
                </div>
              </div>
            ) : (
              <div style={styles.statusMessageBox}>
                <div style={styles.safeIcon}>✓</div>
                <div>
                  <p style={styles.safeText}>
                    System is running in safe mode
                  </p>
                  <p style={styles.infoText}>
                    All vulnerability modules are protected with security measures.
                    Vulnerabilities are mitigated and inputs are sanitized.
                  </p>
                </div>
              </div>
            )}

            <div style={styles.buttonContainer}>
              <button
                onClick={toggleMode}
                disabled={isToggling}
                style={{
                  ...styles.toggleButton,
                  background: mode === "unsafe" ? "#10b981" : "#ef4444",
                  opacity: isToggling ? 0.6 : 1,
                  cursor: isToggling ? "not-allowed" : "pointer"
                }}
              >
                {isToggling ? (
                  <span>Switching...</span>
                ) : (
                  <span>
                    Switch to {mode === "safe" ? "Unsafe" : "Safe"} Mode
                  </span>
                )}
              </button>
            </div>

            <div style={styles.infoBox}>
              <p style={styles.infoText}>
                <strong>Affected modules:</strong> SQL Injection, XSS (Reflected/Stored), 
                File Upload, Command Injection
              </p>
            </div>
          </div>
        </div>

        {/* Database Management Section */}
        <div style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Database Management</h2>
              <p style={styles.sectionDescription}>
                View and reset the application database
              </p>
            </div>
          </div>

          <div style={styles.sectionContent}>
            <div style={styles.buttonGroup}>
              <button
                onClick={loadDatabase}
                disabled={loadingDatabase}
                style={{
                  ...styles.actionButton,
                  opacity: loadingDatabase ? 0.6 : 1,
                  cursor: loadingDatabase ? "not-allowed" : "pointer"
                }}
              >
                {loadingDatabase ? "Loading..." : "📊 View Database"}
              </button>

              <button
                onClick={handleResetDatabase}
                disabled={resettingDatabase}
                style={{
                  ...styles.dangerButton,
                  opacity: resettingDatabase ? 0.6 : 1,
                  cursor: resettingDatabase ? "not-allowed" : "pointer"
                }}
              >
                {resettingDatabase ? "Resetting..." : "🔄 Reset Database"}
              </button>
            </div>

            {resetSuccess && (
              <div style={styles.successMessage}>
                <span style={styles.successIcon}>✅</span>
                <span>Database reset successfully! All comments deleted and default users restored.</span>
              </div>
            )}

            {/* Database View */}
            {showDatabase && databaseData && (
              <div style={styles.databaseView}>
                <div style={styles.databaseHeader}>
                  <h3 style={styles.databaseTitle}>Database Contents</h3>
                  <button
                    onClick={() => setShowDatabase(false)}
                    style={styles.closeButton}
                  >
                    ✕
                  </button>
                </div>

                {/* Users Table */}
                <div style={styles.tableSection}>
                  <h4 style={styles.tableTitle}>
                    Users Table ({databaseData.users?.length || 0} rows)
                  </h4>
                  {databaseData.users && databaseData.users.length > 0 ? (
                    <div style={styles.tableContainer}>
                      <table style={styles.table}>
                        <thead>
                          <tr>
                            <th style={styles.tableHeader}>ID</th>
                            <th style={styles.tableHeader}>Name</th>
                            <th style={styles.tableHeader}>Email</th>
                          </tr>
                        </thead>
                        <tbody>
                          {databaseData.users.map((user) => (
                            <tr key={user.id}>
                              <td style={styles.tableCell}>{user.id}</td>
                              <td style={styles.tableCell}>{user.name}</td>
                              <td style={styles.tableCell}>{user.email}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={styles.emptyMessage}>No users found</p>
                  )}
                </div>

                {/* Comments Table */}
                <div style={styles.tableSection}>
                  <h4 style={styles.tableTitle}>
                    Comments Table ({databaseData.comments?.length || 0} rows)
                  </h4>
                  {databaseData.comments && databaseData.comments.length > 0 ? (
                    <div style={styles.tableContainer}>
                      <table style={styles.table}>
                        <thead>
                          <tr>
                            <th style={styles.tableHeader}>ID</th>
                            <th style={styles.tableHeader}>Text</th>
                          </tr>
                        </thead>
                        <tbody>
                          {databaseData.comments.map((comment) => (
                            <tr key={comment.id}>
                              <td style={styles.tableCell}>{comment.id}</td>
                              <td style={styles.tableCell}>
                                <div style={styles.commentText}>{comment.text}</div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={styles.emptyMessage}>No comments found</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* System Information Section */}
        <div style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>System Information</h2>
              <p style={styles.sectionDescription}>
                Overview of system configuration and affected modules
              </p>
            </div>
          </div>

          <div style={styles.sectionContent}>
            <div style={styles.infoList}>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Security Mode:</span>
                <span style={{
                  ...styles.infoValue,
                  color: mode === "unsafe" ? "#ef4444" : "#10b981"
                }}>
                  {mode === "unsafe" ? "Unsafe (Vulnerable)" : "Safe (Protected)"}
                </span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Database Status:</span>
                <span style={styles.infoValue}>Active</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Affected Modules:</span>
                <span style={styles.infoValue}>5 modules</span>
              </div>
            </div>

            <div style={styles.modulesList}>
              <h4 style={styles.modulesTitle}>Vulnerability Modules:</h4>
              <ul style={styles.moduleList}>
                <li>SQL Injection - Prepared statements vs string concatenation</li>
                <li>XSS (Reflected) - Input sanitization enabled/disabled</li>
                <li>XSS (Stored) - Input sanitization enabled/disabled</li>
                <li>File Upload - File type validation and secure storage</li>
                <li>Command Injection - Input validation and sanitization</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <p style={styles.footerText}>
            Changes take effect immediately. This is a controlled environment for security education purposes only.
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
    maxWidth: "1000px",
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
    maxWidth: "1000px",
    width: "100%",
    margin: "0 auto",
    padding: "48px 24px",
    flex: 1
  },

  loadingBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "60vh",
    gap: "20px"
  },

  loadingSpinner: {
    width: "40px",
    height: "40px",
    border: "3px solid rgba(255, 255, 255, 0.1)",
    borderTop: "3px solid #ffffff",
    borderRadius: "50%",
    animation: "spin 1s linear infinite"
  },

  loadingText: {
    color: "#9ca3af",
    fontSize: "14px"
  },

  sectionCard: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "12px",
    padding: "32px",
    marginBottom: "32px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)"
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "24px",
    paddingBottom: "24px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
    gap: "20px"
  },

  sectionTitle: {
    fontSize: "20px",
    fontWeight: "600",
    color: "#ffffff",
    margin: "0 0 8px 0"
  },

  sectionDescription: {
    fontSize: "14px",
    color: "#9ca3af",
    margin: "0",
    lineHeight: "1.5"
  },

  statusBadge: {
    padding: "8px 20px",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "600",
    whiteSpace: "nowrap"
  },

  sectionContent: {
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },

  statusMessageBox: {
    display: "flex",
    gap: "16px",
    alignItems: "flex-start",
    padding: "16px",
    background: "rgba(255, 255, 255, 0.02)",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.06)"
  },

  warningIcon: {
    fontSize: "24px",
    flexShrink: 0
  },

  safeIcon: {
    fontSize: "24px",
    color: "#10b981",
    flexShrink: 0,
    fontWeight: "bold"
  },

  warningText: {
    color: "#ef4444",
    fontSize: "16px",
    fontWeight: "600",
    margin: "0 0 8px 0"
  },

  safeText: {
    color: "#10b981",
    fontSize: "16px",
    fontWeight: "600",
    margin: "0 0 8px 0"
  },

  infoText: {
    color: "#9ca3af",
    fontSize: "14px",
    lineHeight: "1.6",
    margin: "0"
  },

  buttonContainer: {
    display: "flex",
    justifyContent: "flex-start"
  },

  toggleButton: {
    padding: "12px 32px",
    fontSize: "15px",
    fontWeight: "600",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    transition: "all 0.2s ease",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)"
  },

  infoBox: {
    padding: "12px 16px",
    background: "rgba(255, 255, 255, 0.02)",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.06)"
  },

  buttonGroup: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap"
  },

  actionButton: {
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: "600",
    background: "rgba(255, 255, 255, 0.08)",
    color: "#ffffff",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "all 0.2s ease"
  },

  dangerButton: {
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: "600",
    background: "rgba(239, 68, 68, 0.1)",
    color: "#ef4444",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "all 0.2s ease"
  },

  successMessage: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    background: "rgba(16, 185, 129, 0.1)",
    border: "1px solid rgba(16, 185, 129, 0.2)",
    borderRadius: "8px",
    color: "#10b981",
    fontSize: "14px"
  },

  successIcon: {
    fontSize: "18px"
  },

  databaseView: {
    marginTop: "20px",
    padding: "20px",
    background: "rgba(0, 0, 0, 0.2)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "8px"
  },

  databaseHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    paddingBottom: "16px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)"
  },

  databaseTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#ffffff",
    margin: "0"
  },

  closeButton: {
    background: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "6px",
    color: "#ffffff",
    width: "32px",
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    fontSize: "18px",
    transition: "all 0.2s ease"
  },

  tableSection: {
    marginBottom: "32px"
  },

  tableTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#ffffff",
    margin: "0 0 16px 0"
  },

  tableContainer: {
    overflowX: "auto",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.06)"
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    background: "rgba(0, 0, 0, 0.3)"
  },

  tableHeader: {
    padding: "12px 16px",
    textAlign: "left",
    fontSize: "13px",
    fontWeight: "600",
    color: "#ffffff",
    background: "rgba(255, 255, 255, 0.05)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)"
  },

  tableCell: {
    padding: "12px 16px",
    fontSize: "14px",
    color: "#e5e5e5",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)"
  },

  commentText: {
    maxWidth: "400px",
    wordBreak: "break-word",
    whiteSpace: "pre-wrap"
  },

  emptyMessage: {
    color: "#9ca3af",
    fontSize: "14px",
    fontStyle: "italic",
    padding: "20px",
    textAlign: "center"
  },

  infoList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    padding: "16px",
    background: "rgba(255, 255, 255, 0.02)",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.06)"
  },

  infoItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },

  infoLabel: {
    fontSize: "14px",
    color: "#9ca3af",
    fontWeight: "500"
  },

  infoValue: {
    fontSize: "14px",
    color: "#ffffff",
    fontWeight: "600"
  },

  modulesList: {
    marginTop: "8px"
  },

  modulesTitle: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#ffffff",
    margin: "0 0 12px 0"
  },

  moduleList: {
    color: "#9ca3af",
    fontSize: "14px",
    lineHeight: "1.8",
    paddingLeft: "20px",
    margin: "0"
  },

  footer: {
    marginTop: "auto",
    padding: "32px 24px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    background: "rgba(0, 0, 0, 0.2)"
  },

  footerContent: {
    maxWidth: "1000px",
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
