import React from 'react';
import { useTranslation } from 'react-i18next';
import { StateView } from './kit';

const Message = ({ onRetry }: { onRetry: () => void }) => {
  const { t } = useTranslation();
  return <StateView message={t('errors.generic')} onRetry={onRetry} />;
};

/** A screen that breaks shows a message with a way back, and never takes the rest of the app with it. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode; onRetry?: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.warn('[Screen]', error);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Message
        onRetry={() => {
          this.props.onRetry?.();
          this.setState({ failed: false });
        }}
      />
    );
  }
}
