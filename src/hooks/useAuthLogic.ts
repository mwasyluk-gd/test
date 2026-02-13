import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthToken } from '../apis/auth-api';
import { useAppStore } from '../store';

export function useAuthLogic() {
  const { token, setToken, selectedEnv, showToast } = useAppStore();

  const [isLogged, setIsLogged] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsLogged(!!token);
  }, [token]);

  const handleLogin = useCallback(async () => {
    if (!selectedEnv) {
      showToast('Debés seleccionar un ambiente válido antes de loguearte.', 'error');
      return;
    }

    try {
      await getAuthToken();
      setToken(sessionStorage.getItem('token'));
      showToast('Token generado con éxito. Sesión iniciada correctamente.', 'success');
    } catch (error) {
      showToast('Ocurrió un error al intentar iniciar sesión.', 'error');
      console.error('Login failed', error);
    }
  }, [setToken, showToast, selectedEnv]);

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem('token');
    setToken(null);
    navigate('/dashboard');
  }, [setToken, navigate]);

  const openLogoutModal = useCallback(() => setLogoutModalOpen(true), []);
  const closeLogoutModal = useCallback(() => setLogoutModalOpen(false), []);

  const handleConfirmLogout = useCallback(() => {
    handleLogout();
    closeLogoutModal();
  }, [handleLogout, closeLogoutModal]);

  return {
    isLogged,
    handleLogin,
    handleLogout,
    logoutModalOpen,
    openLogoutModal,
    closeLogoutModal,
    handleConfirmLogout,
  };
}
