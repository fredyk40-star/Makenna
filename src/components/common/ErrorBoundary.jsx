import { Component } from 'react';
import { motion } from 'framer-motion';
import errorReporter from '../../services/ErrorReportingService';
import { isChunkLoadError, reloadOnceForChunkLoad } from '../../utils/chunkLoadRecovery';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      recoverable: true
    };
  }

  static getDerivedStateFromError(error) {
    return { 
      hasError: true, 
      error,
      recoverable: true
    };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });

    // Report through the shared queue (console output in dev builds).
    errorReporter.capture(error, {
      source: 'ErrorBoundary',
      componentStack: errorInfo?.componentStack,
    });

    // Check if error is recoverable
    const errorMessage = String(error?.message ?? error).toLowerCase();
    const isNetworkError = errorMessage.includes('network') ||
                           errorMessage.includes('offline') ||
                           errorMessage.includes('fetch');
    
    const hasChunkLoadError = isChunkLoadError(error);
    
    if (isNetworkError || hasChunkLoadError) {
      this.setState({ recoverable: true });
      
      // Attempt to recover from chunk load errors
      if (hasChunkLoadError) {
        setTimeout(() => {
          reloadOnceForChunkLoad();
        }, 5000);
      }
    } else {
      this.setState({ recoverable: false });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"
        >
          <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-3xl shadow-soft p-8 text-center">
            <div className="text-6xl mb-4" role="img" aria-label="Smiling face">
              {this.state.recoverable ? '😊' : '🔧'}
            </div>
            <h1 className="font-baloo text-2xl font-bold text-gray-800 dark:text-white mb-2">
              {this.state.recoverable ? 'Something went wrong' : 'Technical Issue'}
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {this.state.recoverable 
                ? "Don't worry, we'll get you back on track!"
                : 'Please try refreshing the page.'
              }
            </p>
            {this.state.error && import.meta.env.DEV && (
              <details className="text-left mb-4">
                <summary className="text-sm text-gray-500 dark:text-gray-400 cursor-pointer">
                  Error Details
                </summary>
                <pre className="mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded text-xs overflow-auto max-h-32">
                  {this.state.error.toString()}
                </pre>
              </details>
            )}
            <button
              onClick={this.handleRetry}
              className="btn-primary"
              aria-label="Refresh page"
            >
              {this.state.recoverable ? 'Try Again' : 'Refresh Page'}
            </button>
            {this.props.onGoHome && (
              <button
                type="button"
                onClick={this.props.onGoHome}
                className="ml-3 rounded-xl border border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                Go to Home
              </button>
            )}
          </div>
        </motion.div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;