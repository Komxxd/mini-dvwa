import { useState } from "react";

export default function CommandInjection() {
  const [ip, setIp] = useState("");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [selectedPayload, setSelectedPayload] = useState(null);
  const [copiedPayload, setCopiedPayload] = useState(null);

  const payloads = [
    {
      name: "Basic Command Chaining - AND",
      payload: "8.8.8.8 && dir",
      description: "Uses && to execute a second command after the first succeeds",
      explanation: "The && operator executes the second command only if the first command succeeds. In this case, after pinging 8.8.8.8, it will execute 'dir' to list directory contents."
    },
    {
      name: "Command Chaining - OR",
      payload: "8.8.8.8 || whoami",
      description: "Uses || to execute a second command if the first fails",
      explanation: "The || operator executes the second command only if the first command fails. If ping fails, it will execute 'whoami' to show the current user."
    },
    {
      name: "Command Separator - Semicolon",
      payload: "8.8.8.8 ; whoami",
      description: "Uses semicolon to execute multiple commands sequentially",
      explanation: "The semicolon (;) allows executing multiple commands in sequence, regardless of whether the previous command succeeded or failed."
    },
    {
      name: "Background Process",
      payload: "8.8.8.8 & whoami",
      description: "Runs ping in background and executes whoami",
      explanation: "The & operator runs the first command in the background and immediately executes the second command in the foreground."
    },
    {
      name: "Pipe Operator",
      payload: "8.8.8.8 | whoami",
      description: "Uses pipe to pass output to next command",
      explanation: "The pipe (|) operator passes the output of the first command as input to the second command. This can be used to chain commands."
    },
    {
      name: "List Directory Contents",
      payload: "8.8.8.8 && dir C:\\",
      description: "Lists files in the C: drive root directory",
      explanation: "After pinging, this executes 'dir C:\\' to list all files and directories in the root of the C: drive, revealing sensitive system information."
    },
    {
      name: "Show Current User",
      payload: "8.8.8.8 && whoami",
      description: "Displays the current system user",
      explanation: "Reveals the username of the account running the web server, which can help attackers understand the system's privilege level."
    },
    {
      name: "Show System Information",
      payload: "8.8.8.8 && systeminfo",
      description: "Displays detailed system configuration information",
      explanation: "Executes 'systeminfo' to show OS version, hardware details, network configuration, and other sensitive system information."
    },
    {
      name: "Network Configuration",
      payload: "8.8.8.8 && ipconfig /all",
      description: "Shows all network adapter configurations",
      explanation: "Reveals IP addresses, DNS servers, MAC addresses, and other network configuration details that could be useful for further attacks."
    },
    {
      name: "Environment Variables",
      payload: "8.8.8.8 && set",
      description: "Lists all environment variables",
      explanation: "Displays all environment variables, which may contain sensitive information like API keys, database credentials, or file paths."
    },
    {
      name: "Process List",
      payload: "8.8.8.8 && tasklist",
      description: "Lists all running processes",
      explanation: "Shows all running processes on the system, which can reveal installed software, services, and potential attack vectors."
    },
    {
      name: "Read File Contents",
      payload: "8.8.8.8 && type C:\\Windows\\System32\\drivers\\etc\\hosts",
      description: "Reads the hosts file contents",
      explanation: "Attempts to read system files. The hosts file can reveal internal network configurations and domain mappings."
    },
    {
      name: "Command Substitution - Backtick",
      payload: "8.8.8.8 && `whoami`",
      description: "Uses backtick for command substitution (may not work on Windows)",
      explanation: "Backticks execute the command inside them and substitute the result. This syntax works on Unix/Linux systems but may not work on Windows."
    },
    {
      name: "Multiple Commands",
      payload: "8.8.8.8 && whoami && ipconfig",
      description: "Chains multiple commands together",
      explanation: "Demonstrates chaining multiple commands using && to execute a series of commands sequentially, gathering multiple pieces of information."
    },
    {
      name: "Conditional Execution",
      payload: "8.8.8.8 && if exist C:\\Windows echo Found",
      description: "Uses conditional logic to check file existence",
      explanation: "Uses Windows batch conditional logic to check if a file or directory exists, which can be used to probe the system structure."
    },
    {
      name: "Write to File",
      payload: "8.8.8.8 && echo test > C:\\temp\\test.txt",
      description: "Attempts to write data to a file",
      explanation: "Demonstrates how command injection can be used to write files, potentially creating backdoors or modifying system files if permissions allow."
    },
    {
      name: "Network Connections",
      payload: "8.8.8.8 && netstat -an",
      description: "Shows all network connections and listening ports",
      explanation: "Reveals active network connections, listening ports, and established connections, which can help map the network and identify services."
    },
    {
      name: "User Accounts",
      payload: "8.8.8.8 && net user",
      description: "Lists all user accounts on the system",
      explanation: "Displays all user accounts on the Windows system, which can help identify potential targets for privilege escalation attacks."
    }
  ];

  const handleSearch = async () => {
    if (!ip.trim()) {
      alert("Please enter an IP address");
      return;
    }

    setLoading(true);
    setResponse(null);
    setShowExplanation(false);

    try {
      const res = await fetch("http://localhost:3000/api/cmd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip }),
      });

      const data = await res.json();
      setResponse(data);
      
      // Auto-show explanation if payload matches
      const matchedPayload = payloads.find(p => p.payload === ip.trim());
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
    setIp(payload.payload);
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
            <h1 style={styles.pageTitle}>Command Injection</h1>
            <p style={styles.pageSubtitle}>
              Learn how command injection attacks work and how to prevent them. Test various payloads 
              to understand how attackers can execute arbitrary OS commands on the server.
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
                <h2 style={styles.educationTitle}>What is Command Injection?</h2>
              </div>
              <div style={styles.educationContent}>
                <p style={styles.educationText}>
                  Command Injection is a security vulnerability that allows attackers to execute arbitrary 
                  operating system commands on a server by injecting malicious input into an application. 
                  This occurs when user input is improperly sanitized and directly passed to system commands 
                  or shell interpreters.
                </p>
                <p style={styles.educationText}>
                  Attackers can exploit command injection to read sensitive files, modify system configurations, 
                  access databases, or even gain full control of the server. The severity depends on the 
                  privileges of the application process running the commands.
                </p>
                <p style={styles.educationText}>
                  Common injection points include system commands, shell scripts, and functions that execute 
                  external programs. Attackers use special characters like <code style={styles.inlineCode}>&amp;&amp;</code>, 
                  <code style={styles.inlineCode}>;</code>, <code style={styles.inlineCode}>|</code>, and 
                  <code style={styles.inlineCode}>||</code> to chain or modify commands.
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
{`const { exec } = require('child_process');

app.post('/api/cmd', (req, res) => {
  const { ip } = req.body;
  
  // ❌ User input directly in command
  const cmd = \`ping -n 2 \${ip}\`;
  
  exec(cmd, (err, stdout, stderr) => {
    // If user enters: 8.8.8.8 && dir
    // Command becomes: ping -n 2 8.8.8.8 && dir
    // Both commands execute!
    res.json({ output: stdout });
  });
});`}
                  </pre>
                  <div style={styles.codeExplanation}>
                    <p style={styles.explanationText}>
                      <strong>Problem:</strong> User input is directly concatenated into the command string. 
                      If a user enters <code style={styles.inlineCode}>8.8.8.8 &amp;&amp; dir</code>, the shell 
                      interprets the <code style={styles.inlineCode}>&amp;&amp;</code> as a command separator, 
                      executing both the ping and the dir command.
                    </p>
                    <pre style={styles.exampleQuery}>
{`Executed: ping -n 2 8.8.8.8 && dir
Result: Both ping and directory listing execute`}
                    </pre>
                  </div>
                </div>

                <div style={styles.codeBlock}>
                  <div style={styles.codeHeader}>
                    <span style={styles.codeBadgeSafe}>✅ Safe Code</span>
                  </div>
                  <pre style={styles.codePre}>
{`const { exec } = require('child_process');

// Validate input format
const ipRegex = /^(\\d{1,3}\\.){3}\\d{1,3}$/;

app.post('/api/cmd', (req, res) => {
  const { ip } = req.body;
  
  // ✔ Validate before using
  if (!ipRegex.test(ip)) {
    return res.json({ error: 'Invalid IP format' });
  }
  
  // Still use exec, but input is validated
  const cmd = \`ping -n 2 \${ip}\`;
  
  // Better: Use execFile with arguments array
  execFile('ping', ['-n', '2', ip], (err, stdout) => {
    res.json({ output: stdout });
  });
});`}
                  </pre>
                  <div style={styles.codeExplanation}>
                    <p style={styles.explanationText}>
                      <strong>Solution:</strong> Validate input using a strict regex pattern that only allows 
                      valid IP addresses. This prevents command injection characters from being included. 
                      Even better, use <code style={styles.inlineCode}>execFile</code> with an arguments array 
                      instead of string concatenation, which prevents shell interpretation.
                    </p>
                    <p style={styles.explanationText}>
                      <strong>Best Practice:</strong> Use parameterized command execution (like <code style={styles.inlineCode}>execFile</code> 
                      with arguments) or whitelist-based validation. Never trust user input in command strings.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payload Library */}
            <div style={styles.payloadCard}>
              <div style={styles.payloadHeader}>
                <span style={styles.payloadIcon}>🎯</span>
                <h3 style={styles.sectionTitle}>Command Injection Payloads</h3>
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
                <h3 style={styles.sectionTitle}>How to Prevent Command Injection</h3>
              </div>
              <div style={styles.preventionContent}>
                <ul style={styles.preventionList}>
                  <li>
                    <strong>Input Validation:</strong> Use strict whitelist validation (e.g., regex for IP addresses) 
                    to ensure only expected characters and formats are accepted. Reject any input containing command 
                    separators or special characters.
                  </li>
                  <li>
                    <strong>Avoid Shell Execution:</strong> Never use functions that invoke shell interpreters 
                    (like <code style={styles.inlineCode}>exec</code>, <code style={styles.inlineCode}>system</code>, 
                    or <code style={styles.inlineCode}>eval</code>). Use safer alternatives like 
                    <code style={styles.inlineCode}>execFile</code> with argument arrays.
                  </li>
                  <li>
                    <strong>Parameterized Commands:</strong> Use APIs that accept command arguments as arrays 
                    rather than strings. This prevents shell interpretation of special characters.
                  </li>
                  <li>
                    <strong>Least Privilege:</strong> Run application processes with minimal system privileges. 
                    If command injection occurs, limit the damage by restricting what commands can be executed.
                  </li>
                  <li>
                    <strong>Whitelist Commands:</strong> If you must execute system commands, maintain a whitelist 
                    of allowed commands and validate against it before execution.
                  </li>
                  <li>
                    <strong>Escape Special Characters:</strong> If you must use user input in commands, properly 
                    escape or sanitize special characters that have meaning in shell contexts (e.g., &amp;&amp;, ||, ;, |, `, $).
                  </li>
                  <li>
                    <strong>Use Libraries:</strong> Prefer using well-maintained libraries for common operations 
                    (e.g., network libraries instead of ping commands) that handle input validation internally.
                  </li>
                  <li>
                    <strong>Sandboxing:</strong> Execute commands in isolated environments or containers with 
                    restricted access to system resources and files.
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
                <label style={styles.label}>IP Address</label>
                <div style={styles.inputContainer}>
                  <input
                    value={ip}
                    onChange={(e) => setIp(e.target.value)}
                    onKeyPress={handleKeyPress}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                    }}
                    placeholder="Enter IP address or select a payload"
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
                    {loading ? "Running..." : "Run Ping"}
                  </button>
                </div>
                <p style={styles.hint}>
                  💡 <strong>Tip:</strong> Click any payload from the left to auto-fill, or enter your own. 
                  In unsafe mode, you can inject commands using operators like <code style={styles.inlineCode}>&amp;&amp;</code>, 
                  <code style={styles.inlineCode}>;</code>, or <code style={styles.inlineCode}>|</code>.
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
                          <span>This payload was blocked because the system is in Safe Mode using input validation.</span>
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

                {/* Command Display (Unsafe Mode) */}
                {!response.error && response.command && (
                  <div style={styles.commandBox}>
                    <div style={styles.commandHeader}>
                      <span style={styles.commandIcon}>⚡</span>
                      <span style={styles.commandTitle}>Executed Command</span>
                    </div>
                    <div style={styles.commandContent}>
                      <code style={styles.commandCode}>{response.command}</code>
                    </div>
                    {response.mode === "unsafe" && (
                      <div style={styles.warningBox}>
                        <span style={styles.warningIcon}>⚠️</span>
                        <span style={styles.warningText}>
                          <strong>Command Injection Detected!</strong> The injected command was executed along with the ping command.
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Output Display */}
                {!response.error && response.output && (
                  <div style={styles.outputSection}>
                    <div style={styles.outputHeader}>
                      <span style={styles.outputLabel}>Command Output</span>
                    </div>
                    <div style={styles.outputContainer}>
                      <pre style={styles.outputPre}>{response.output}</pre>
                    </div>
                  </div>
                )}

                {/* Safe Mode Success */}
                {!response.error && response.mode === "safe" && response.output && !response.command && (
                  <div style={styles.successBox}>
                    <div style={styles.successHeader}>
                      <span style={styles.successIcon}>✅</span>
                      <span style={styles.successTitle}>Command Executed Safely</span>
                    </div>
                    <div style={styles.successContent}>
                      <p style={styles.successText}>
                        The IP address was validated before execution. Only valid IP addresses are accepted, 
                        preventing command injection attacks.
                      </p>
                    </div>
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
            This module demonstrates command injection vulnerabilities for educational purposes. Always validate 
            and sanitize user input before using it in system commands. Never execute user input directly in shell commands.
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

  commandBox: {
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    borderRadius: "8px",
    padding: "16px",
    marginBottom: "16px"
  },

  commandHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "12px"
  },

  commandIcon: {
    fontSize: "18px"
  },

  commandTitle: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#ef4444"
  },

  commandContent: {
    marginTop: "8px"
  },

  commandCode: {
    fontFamily: "'Courier New', monospace",
    fontSize: "13px",
    color: "#ef4444",
    wordBreak: "break-all",
    display: "block",
    padding: "10px",
    background: "rgba(0, 0, 0, 0.3)",
    borderRadius: "6px"
  },

  warningBox: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    padding: "12px",
    background: "rgba(239, 68, 68, 0.15)",
    border: "1px solid rgba(239, 68, 68, 0.3)",
    borderRadius: "6px",
    marginTop: "12px"
  },

  warningIcon: {
    fontSize: "18px",
    flexShrink: 0
  },

  warningText: {
    color: "#ef4444",
    fontSize: "13px",
    lineHeight: "1.5"
  },

  outputSection: {
    marginTop: "8px"
  },

  outputHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "12px"
  },

  outputLabel: {
    fontSize: "14px",
    color: "#ffffff",
    fontWeight: "600"
  },

  outputContainer: {
    background: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "8px",
    overflow: "hidden"
  },

  outputPre: {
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
    lineHeight: "1.5",
    margin: "0"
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
