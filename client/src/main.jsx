import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { ThemeProvider } from "./contexts/ThemeContext";
import "./styles.css";

const rootElement = document.getElementById("root");

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "Unknown rendering error"
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("App render error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "24px", fontFamily: "Inter, sans-serif", background: "#f8fafc", color: "#0f172a" }}>
          <div style={{ maxWidth: "700px", background: "white", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "20px", boxShadow: "0 12px 34px rgba(15,23,42,0.08)" }}>
            <h1 style={{ marginTop: 0, marginBottom: "12px" }}>UI error detected</h1>
            <p style={{ margin: 0, lineHeight: 1.6 }}>
              App render me runtime issue aaya. Page refresh karo; agar issue repeat ho to error message share karo:
            </p>
            <pre style={{ marginTop: "12px", background: "#f1f5f9", borderRadius: "8px", padding: "12px", overflowX: "auto" }}>{this.state.message}</pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(rootElement).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </AppErrorBoundary>
  </React.StrictMode>
);
