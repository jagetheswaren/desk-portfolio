import { Component, type ErrorInfo, type ReactNode } from 'react';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ((error: Error, reset: () => void) => ReactNode);
  label?: string;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Reusable React Error Boundary isolating WebGL/3D crashes and route failures
 * so a single widget error never blanks the entire portfolio.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error(`[ErrorBoundary${this.props.label ? `:${this.props.label}` : ''}]`, error, info);
    }
  }

  private reset = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    if (typeof this.props.fallback === 'function') {
      return this.props.fallback(error, this.reset);
    }
    if (this.props.fallback !== undefined) {
      return this.props.fallback;
    }

    return (
      <div
        role="alert"
        className="mx-auto my-8 max-w-md border border-[#0b0b0f]/25 bg-[#f4f1ea] p-6 text-center text-[#0b0b0f] shadow-[0_8px_24px_rgba(11,11,15,0.12)]"
      >
        <p className="font-mono-label text-[0.62rem] font-bold text-[#b23830]">
          {this.props.label ?? 'Render Error'}
        </p>
        <p className="mt-2 text-sm text-[#2c2c34]">
          This panel ran into an unexpected error. You can retry without reloading the site.
        </p>
        <button
          type="button"
          onClick={this.reset}
          className="font-mono-label mt-4 inline-flex min-h-[44px] cursor-pointer items-center border border-[#0b0b0f] bg-[#0b0b0f] px-4 py-2 text-[0.64rem] font-semibold text-[#f4f1ea]"
        >
          Retry
        </button>
      </div>
    );
  }
}
