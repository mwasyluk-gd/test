export type ToastSeverity = 'success' | 'error' | 'warning' | 'info' | undefined;

export interface ToastActions {
  showToast: (message: string, severity: Exclude<ToastSeverity, undefined>) => void;
  closeToast: () => void;
}

export interface ToastState {
  toastOpen: boolean;
  toastMessage: string;
  toastSeverity: ToastSeverity;
}
