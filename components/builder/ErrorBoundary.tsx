'use client';

import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback: (retry: () => void) => React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * React only lets error boundaries be class components. Kept generic (a
 * `fallback` render-prop) so it can wrap the photo/crop subtree, the
 * generation step, or anything else without a bespoke boundary per site.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Builder workspace error boundary caught:', error, info.componentStack);
  }

  retry = () => this.setState({ hasError: false });

  render() {
    if (this.state.hasError) return this.props.fallback(this.retry);
    return this.props.children;
  }
}
