import { Component, type ErrorInfo, type ReactNode } from 'react';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error handled gracefully by fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen flex items-center justify-center p-6 bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
          <div className="max-w-md w-full rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container p-6 flex flex-col gap-4 text-center">
            <h1 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
              Something went wrong loading this page
            </h1>
            <p className="font-body text-[15px] leading-[23px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Please reload to continue using Nivesh by Radhe, or message Radhe directly on WhatsApp.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] px-5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm font-semibold"
              >
                Reload Page
              </button>
              <a
                href="https://wa.me/919569862667"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2 rounded-md bg-whatsapp hover:bg-whatsapp-hover text-on-whatsapp border border-[#09554C]/40 dark:border-white/15 shadow-sm hover:shadow font-label text-label-sm font-semibold tracking-[0.01em] transition-all duration-150 inline-flex items-center justify-center gap-2"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>WhatsApp +91 95698 62667</span>
              </a>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
