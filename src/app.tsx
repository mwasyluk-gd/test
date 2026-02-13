import './app.css';
import { CustomAppBar } from './components/CustomAppBar';
import { NoToken } from './components/NoToken';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { Routes, Route, Navigate } from 'react-router-dom';
import HistoryPage from './pages/HistoryPage';
import OperationPage from './pages/OperationPage';
import { useAppStore } from './store';
import DashboardPage from './pages/DashboardPage';
import { SettingsPage } from './pages/SettingsPage';
import AuthorizationPage from './pages/AuthorizationPage';
import ErrorDictionaryPage from './pages/ErrorCodesPage';

function App() {
  const token = useAppStore((s) => s.token);
  const apiError = useAppStore((s) => s.apiError);
  const setApiError = useAppStore((s) => s.setApiError);

  return (
    <>
      <CustomAppBar />
      {token ? (
        <Routes>
          <Route path="/authorizations" element={<AuthorizationPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/operation" element={<OperationPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/wiki/errores" element={<ErrorDictionaryPage />} />
          <Route path="/wiki" element={<Navigate to="/wiki/errores" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      ) : (
        <NoToken />
      )}
      <Snackbar
        open={!!apiError}
        autoHideDuration={5000}
        onClose={() => setApiError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setApiError(null)} severity="error" sx={{ width: '100%' }}>
          {apiError}
        </Alert>
      </Snackbar>
    </>
  );
}

export default App;
