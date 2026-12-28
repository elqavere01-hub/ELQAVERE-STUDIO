import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ELQAVERE ErrorBoundary:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.hash = '#/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F3EFE5] text-[#38322D] flex items-center justify-center px-6">
          <div className="max-w-md w-full border border-[#DED5C5] bg-[#FAF8F3] p-8 text-center">
            <h1 className="font-editorial text-3xl text-[#29352D] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#5C544D] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 bg-[#29352D] text-[#F3EFE5] px-5 py-2.5 text-sm font-medium hover:bg-[#1E2821] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Return to Homepage
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
