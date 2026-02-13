import { create } from 'zustand';
import { ToastActions, ToastState } from './types/Toast';

interface Settings {
  AUTH_API_URL: string;
  REMITTANCE_API_URL: string;
  REMITTANCE_PERSISTENCE_API_URL: string;
  CLIENT_ID: string;
  CLIENT_SECRET: string;
  AGENCY_ID: string;
  TERMINAL_ID: string;
  OPERATOR_ID: string;
  OPERATION_CURRENCY_ID: string;
  api_url: string;
}

export type Environments = Record<string, Settings>;

interface AppState extends ToastState {
  token: string | null;
  environments: Environments;
  selectedEnv: string | undefined;
  settings: Settings | null;
  apiError: string | null;
  helpModeActive: boolean;
}

interface AppActions extends ToastActions {
  setToken: (token: string | null) => void;
  setEnvironments: (envs: Environments) => void;
  setSelectedEnv: (env: string | undefined) => void;
  setSettings: (settings: Settings | null) => void;
  setApiError: (msg: string | null) => void;
  resetOperation: () => void;
  toggleHelpMode: () => void;
  deleteEnvironment: (envKey: string) => void;
  renameEnvironment: (oldKey: string, newKey: string) => boolean;
}

export const useAppStore = create<AppState & AppActions>((set, get) => ({
  token: sessionStorage.getItem('token') || null,
  environments: (() => {
    try {
      return JSON.parse(localStorage.getItem('environments') || '{}');
    } catch {
      return {};
    }
  })(),
  selectedEnv: localStorage.getItem('selectedEnv') || '',
  settings: (() => {
    try {
      const envs = JSON.parse(localStorage.getItem('environments') || '{}');
      const selected = localStorage.getItem('selectedEnv');
      return selected ? envs[selected] || null : null;
    } catch {
      return null;
    }
  })(),

  toastOpen: false,
  toastMessage: '',
  toastSeverity: undefined,
  apiError: null,
  helpModeActive: false,

  setToken: (token) => {
    if (token) sessionStorage.setItem('token', token);
    else sessionStorage.removeItem('token');
    set({ token });
  },

  setEnvironments: (envs) => {
    localStorage.setItem('environments', JSON.stringify(envs));
    set({ environments: envs });
    const current = get().selectedEnv;
    if (current && !envs[current]) {
      const first = Object.keys(envs)[0];
      set({ selectedEnv: first || undefined });
    }
  },

  deleteEnvironment: (envKey) => {
    const envs = { ...get().environments };
    delete envs[envKey];
    get().setEnvironments(envs);
  },

  renameEnvironment: (oldKey, newKey) => {
    const envs = { ...get().environments };
    const selectedEnv = get().selectedEnv;

    if (envs[newKey]) {
      return false;
    }

    envs[newKey] = envs[oldKey];
    delete envs[oldKey];

    get().setEnvironments(envs);

    if (selectedEnv === oldKey) {
      get().setSelectedEnv(newKey);
    }

    return true;
  },

  setSelectedEnv: (env) => {
    if (env) {
      localStorage.setItem('selectedEnv', env);
    } else {
      localStorage.removeItem('selectedEnv');
    }

    const envs = get().environments;
    sessionStorage.removeItem('token');
    set({
      selectedEnv: env,
      settings: env ? envs[env] || null : null,
      token: null,
    });
  },

  setSettings: (settings) => {
    set({ settings });
  },

  setApiError: (msg: string | null) => set({ apiError: msg }),

  resetOperation: () => {
    const event = new CustomEvent('resetOperation');
    window.dispatchEvent(event);
  },

  toggleHelpMode: () => set((state) => ({ helpModeActive: !state.helpModeActive })),

  showToast: (message, severity) =>
    set({
      toastMessage: message,
      toastSeverity: severity,
      toastOpen: true,
    }),
  closeToast: () =>
    set({
      toastOpen: false,
      toastMessage: '',
      toastSeverity: undefined,
    }),
}));
