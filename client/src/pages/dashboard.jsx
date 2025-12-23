import { Link } from "react-router-dom";

export default function Dashboard() {
  const modules = [
    { 
      name: "SQL Injection", 
      path: "/sqli", 
      desc: "Database query manipulation attack",
      icon: "💉",
      color: "#ef4444"
    },
    { 
      name: "Reflected XSS", 
      path: "/xss/reflected", 
      desc: "Client-side script injection attack",
      icon: "🪞",
      color: "#f97316"
    },
    { 
      name: "Stored XSS", 
      path: "/xss/stored", 
      desc: "Persistent script injection via database",
      icon: "💾",
      color: "#f97316"
    },
    { 
      name: "File Upload", 
      path: "/upload", 
      desc: "Malicious file upload exploitation",
      icon: "📁",
      color: "#eab308"
    },
    { 
      name: "Command Injection", 
      path: "/cmd", 
      desc: "OS command execution vulnerability",
      icon: "⚡",
      color: "#ef4444"
    },
    { 
      name: "Security Toggle", 
      path: "/admin", 
      desc: "Switch between secure/unsafe modes",
      icon: "🔒",
      color: "#10b981"
    },
  ];

  return (
    <div style={styles.container}>
      {/* Header Section */}
      <header style={styles.header}>
        <div style={styles.titleSection}>
          <h1 style={styles.title}>Vulnerability Testing Lab</h1>
          <p style={styles.subtitle}>
            Educational security testing environment for learning web application vulnerabilities
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main style={styles.main}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Security Modules</h2>
          <p style={styles.sectionDesc}>
            Select a module to explore different types of web application vulnerabilities
          </p>
        </div>

        <div style={styles.grid}>
          {modules.map((m, index) => (
            <Link 
              key={m.path} 
              to={m.path} 
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 32px rgba(0, 0, 0, 0.4)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                const accent = e.currentTarget.querySelector('[data-accent]');
                if (accent) accent.style.opacity = '1';
                const arrow = e.currentTarget.querySelector('[data-arrow]');
                if (arrow) arrow.style.transform = 'translateX(4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.2)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                const accent = e.currentTarget.querySelector('[data-accent]');
                if (accent) accent.style.opacity = '0';
                const arrow = e.currentTarget.querySelector('[data-arrow]');
                if (arrow) arrow.style.transform = 'translateX(0)';
              }}
            >
              <div style={styles.cardHeader}>
                <div style={styles.cardIconWrapper}>
                  <span style={styles.cardIcon}>{m.icon}</span>
                </div>
              </div>
              
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{m.name}</h3>
                <p style={styles.cardDesc}>{m.desc}</p>
              </div>

              <div style={styles.cardFooter}>
                <span style={styles.cardLink}>
                  Open Module
                  <span style={styles.arrow} data-arrow>→</span>
                </span>
              </div>

              <div style={styles.cardAccent} data-accent></div>
            </Link>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <p style={styles.footerText}>
            This is a controlled environment for security education purposes only. 
            Do not use these techniques on systems you do not own or have explicit permission to test.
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

  header: {
    padding: "48px 24px 40px",
    background: "linear-gradient(180deg, #1f1f1f 0%, #181818 100%)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)"
  },

  titleSection: {
    maxWidth: "1200px",
    margin: "0 auto",
    textAlign: "center"
  },

  title: {
    fontSize: "clamp(32px, 5vw, 48px)",
    fontWeight: "700",
    color: "#ffffff",
    margin: "0 0 12px 0",
    letterSpacing: "-1px",
    lineHeight: "1.2"
  },

  subtitle: {
    fontSize: "16px",
    color: "#9ca3af",
    margin: "0",
    lineHeight: "1.5",
    maxWidth: "600px",
    marginLeft: "auto",
    marginRight: "auto"
  },

  main: {
    maxWidth: "1200px",
    width: "100%",
    margin: "0 auto",
    padding: "48px 24px",
    flex: 1
  },

  sectionHeader: {
    marginBottom: "32px",
    textAlign: "center"
  },

  sectionTitle: {
    fontSize: "24px",
    fontWeight: "600",
    color: "#ffffff",
    margin: "0 0 8px 0",
    letterSpacing: "-0.3px"
  },

  sectionDesc: {
    fontSize: "15px",
    color: "#9ca3af",
    margin: "0",
    lineHeight: "1.5"
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "24px",
    width: "100%"
  },

  card: {
    position: "relative",
    padding: "24px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "12px",
    textDecoration: "none",
    color: "#e5e5e5",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)",
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    overflow: "hidden",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column"
  },

  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px"
  },

  cardIconWrapper: {
    width: "48px",
    height: "48px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.06)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },

  cardIcon: {
    fontSize: "24px"
  },

  cardBody: {
    flex: 1,
    marginBottom: "20px"
  },

  cardTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#ffffff",
    margin: "0 0 8px 0",
    letterSpacing: "-0.2px",
    lineHeight: "1.3"
  },

  cardDesc: {
    fontSize: "14px",
    color: "#9ca3af",
    margin: "0",
    lineHeight: "1.5"
  },

  cardFooter: {
    paddingTop: "16px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)"
  },

  cardLink: {
    fontSize: "14px",
    color: "#ffffff",
    fontWeight: "500",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "all 0.2s ease"
  },

  arrow: {
    transition: "transform 0.2s ease",
    fontSize: "16px"
  },

  cardAccent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "3px",
    background: "rgba(255, 255, 255, 0.2)",
    opacity: 0,
    transition: "opacity 0.2s ease"
  },

  footer: {
    marginTop: "auto",
    padding: "32px 24px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    background: "rgba(0, 0, 0, 0.2)"
  },

  footerContent: {
    maxWidth: "1200px",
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
