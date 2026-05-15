import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  declare readonly props: Readonly<Props>;
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Gandha-Siri UI error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-cream p-8 font-sans flex items-center justify-center">
          <div className="max-w-lg w-full bg-white border border-alert-red/30 rounded-2xl p-6 shadow-lg">
            <h1 className="text-xl font-bold text-forest-dark mb-2">Something went wrong</h1>
            <p className="text-sm text-earth mb-4 font-mono break-words">{this.state.error.message}</p>
            <button
              type="button"
              className="bg-forest text-white px-6 py-3 rounded-xl font-bold"
              onClick={() => window.location.reload()}
            >
              Reload app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
