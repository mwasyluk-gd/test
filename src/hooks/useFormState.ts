import { useState } from 'react';

export const useFormState = () => {
  const [panelState, setPanelState] = useState<{ response: unknown; status: number } | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSuccess = (result: unknown) => {
    setPanelState({ response: result, status: 200 });
    setSubmitted(false);
  };

  const handleError = (error: unknown) => {
    const errorObj = error as {
      response?: { data?: unknown; status?: number };
      data?: unknown;
      status?: number;
    };
    let data = errorObj?.response?.data || errorObj?.data || error;
    const status = errorObj?.response?.status || errorObj?.status || 500;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch {
        console.log('Error parsing error data');
      }
    }
    setPanelState({ response: data, status });
    setSubmitted(false);
  };

  const startSubmission = () => {
    setSubmitted(true);
  };

  const cancelSubmission = () => {
    setSubmitted(false);
  };

  return {
    response: panelState?.response || null,
    status: panelState?.status || undefined,
    submitted,
    setSubmitted,
    handleSuccess,
    handleError,
    startSubmission,
    cancelSubmission,
    setPanelState,
  };
};
