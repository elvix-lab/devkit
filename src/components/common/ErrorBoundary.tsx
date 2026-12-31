import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  retryLabel?: string;
  unknownErrorLabel?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || '',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Tool render error:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-6 text-center space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {this.props.fallbackTitle || 'Something went wrong in this tool'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 break-words font-mono">
              {this.state.errorMessage || this.props.unknownErrorLabel || 'Unexpected runtime error'}
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium text-white cursor-pointer"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{this.props.retryLabel || 'Retry'}</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
