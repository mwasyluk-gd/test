import { useState, useCallback } from 'react';

type Severity = 'success' | 'error' | '';

export function useToastState() {
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<Severity>('');

  const showToast = useCallback((message: string, severity: Severity) => {
    setToastMessage(message);
    setToastSeverity(severity);
    setToastOpen(true);
  }, []);

  const closeToast = useCallback((_event: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setToastOpen(false);
    setToastSeverity('');
    setToastMessage('');
  }, []);

  return {
    toastOpen,
    toastMessage,
    toastSeverity,
    showToast,
    closeToast,
  };
}
