import { Component } from 'react';

import ErrorFallback from '../ErrorFallback';

/** Last-resort boundary for errors thrown outside the router's own error handling. */
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // Replaced by a monitoring service (e.g. Sentry) in a later phase.
    console.error('Unhandled UI error', error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          title="Something went wrong"
          message="Please reload the page. If the problem continues, try again later."
          actionLabel="Reload page"
          onAction={this.handleReload}
        />
      );
    }
    return this.props.children;
  }
}
