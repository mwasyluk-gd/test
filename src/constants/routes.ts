export const AppRoutes = {
  DASHBOARD: 'dashboard',
  OPERATION: 'operation',
  HISTORY: 'history',
  AUTHORIZATIONS: 'authorizations',
  SETTINGS: 'settings',
} as const;

export const RouteNamesMap: Record<keyof typeof AppRoutes, string> = {
  DASHBOARD: 'Dashboard',
  OPERATION: 'Nueva Operación',
  HISTORY: 'Historial',
  AUTHORIZATIONS: 'Autorizaciones',
  SETTINGS: 'Configuración',
};
