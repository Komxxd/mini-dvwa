import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

export default function GlobalHeader() {
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  // Fetch current mode
  const loadMode = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/admin");
      const data = await res.json();
      setMode(data.secure ? "safe" : "unsafe");
    } catch (err) {
      console.error("Failed to fetch mode");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMode();
    // Refresh mode every 2 seconds to stay in sync
    const interval = setInterval(loadMode, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={styles.header}>
      <div style={styles.headerContent}>
        <Link to="/" style={styles.logoLink}>
          <div style={styles.logo}>Mini DVWA</div>
          <span style={styles.version}>v1.0</span>
        </Link>

        <div style={styles.rightSection}>
          {!loading && (
            <Link 
              to="/admin" 
              style={{
                ...styles.modeIndicator,
                ...(location.pathname === "/admin" ? styles.activeModeIndicator : {})
              }}
              onMouseEnter={(e) => {
                if (location.pathname !== "/admin") {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.12)";
                }
              }}
              onMouseLeave={(e) => {
                if (location.pathname !== "/admin") {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.04)";
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.06)";
                }
              }}
            >
              <div
                style={{
                  ...styles.modeDot,
                  background: mode === "unsafe" ? "#ef4444" : "#10b981"
                }}
              ></div>
              <span style={styles.modeText}>
                {mode === "unsafe" ? "Unsafe Mode" : "Safe Mode"}
              </span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  header: {
    position: "sticky",
    top: 0,
    zIndex: 100,
    background: "rgba(24, 24, 24, 0.95)",
    backdropFilter: "blur(10px)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
    padding: "16px 24px"
  },

  headerContent: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },

  logoLink: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    textDecoration: "none",
    color: "inherit"
  },

  logo: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#ffffff",
    letterSpacing: "-0.5px"
  },

  version: {
    fontSize: "12px",
    color: "#9ca3af",
    padding: "3px 8px",
    background: "rgba(255, 255, 255, 0.06)",
    borderRadius: "4px"
  },

  rightSection: {
    display: "flex",
    alignItems: "center",
    gap: "16px"
  },

  modeIndicator: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "6px 12px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "6px",
    textDecoration: "none",
    transition: "all 0.2s ease",
    cursor: "pointer"
  },

  modeDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    flexShrink: 0
  },

  modeText: {
    fontSize: "13px",
    color: "#ffffff",
    fontWeight: "500"
  },

  activeModeIndicator: {
    background: "rgba(255, 255, 255, 0.08)",
    borderColor: "rgba(255, 255, 255, 0.12)"
  }
};

