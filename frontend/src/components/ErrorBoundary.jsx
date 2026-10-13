import { Component } from "react";

/**
 * Catches unexpected rendering errors so visitors see a friendly message
 * instead of a blank page (NFR-6). Must be a class component per React's API.
 * Wraps the whole app in main.jsx.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children The app to render while nothing has gone wrong.
 */
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unexpected error:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="container section" role="alert" style={{ textAlign: "center" }}>
        <h1>Something went wrong</h1>
        <p className="muted">We&apos;re sorry — please refresh the page or try again in a moment.</p>
        <a href="/" className="btn">
          Back to Home
        </a>
      </div>
    );
  }
}
