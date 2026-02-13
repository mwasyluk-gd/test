import { useAppStore } from '../store';

export function useEnvConfig() {
  return useAppStore((s) => s.settings);
}

export function getEnvConfig() {
  try {
    const environments = JSON.parse(localStorage.getItem('environments') || '{}');
    const selectedEnv = localStorage.getItem('selectedEnv') || '';
    if (selectedEnv && environments[selectedEnv]) {
      return environments[selectedEnv];
    }
  } catch {
    return undefined;
  }
  return undefined;
}
