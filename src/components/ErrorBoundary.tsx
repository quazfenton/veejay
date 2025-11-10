import { Component, ErrorInfo, ReactNode } from 'react'
import '../styles/ErrorBoundary.css'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    this.setState({
      error,
      errorInfo
    })
  }

  private handleReload = () => {
    window.location.reload()
  }

  private handleReset = () => {
    // Clear localStorage
    localStorage.clear()
    window.location.reload()
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-container">
            <h1>⚠️ Something Went Wrong</h1>
            <p className="error-message">
              veejaY encountered an unexpected error and needs to restart.
            </p>
            
            {this.state.error && (
              <div className="error-details">
                <h3>Error Details:</h3>
                <pre>{this.state.error.toString()}</pre>
                {this.state.errorInfo && (
                  <details>
                    <summary>Stack Trace</summary>
                    <pre>{this.state.errorInfo.componentStack}</pre>
                  </details>
                )}
              </div>
            )}

            <div className="error-actions">
              <button onClick={this.handleReload} className="primary">
                Reload Application
              </button>
              <button onClick={this.handleReset} className="secondary">
                Reset & Reload (Clear Data)
              </button>
            </div>

            <div className="error-help">
              <p>If the problem persists:</p>
              <ul>
                <li>Try a different browser (Chrome, Firefox, or Edge recommended)</li>
                <li>Update your browser to the latest version</li>
                <li>Check if WebGL is enabled in browser settings</li>
                <li>Disable browser extensions that might interfere</li>
              </ul>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
