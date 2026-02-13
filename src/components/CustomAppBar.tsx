import { useState, useCallback } from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import SettingsIcon from '@mui/icons-material/Settings';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import Tooltip from '@mui/material/Tooltip';
import RefreshIcon from '@mui/icons-material/Refresh';
import MenuIcon from '@mui/icons-material/Menu';
import { HelpOutlined } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { SettingsPanel } from './SettingsPanel';
import { HelpTooltip } from './ui/HelpTooltip';
import Logo from './Logo';
import { LogoutConfirmationDialog } from './ui/LogoutConfirmationDialog';
import { LoginToast } from './ui/LoginToast';
import { EnvSelector } from './ui/EnvSelector';
import { ConnectionStatusChip } from './ui/ConnectionStatusChip';
import { useAuthLogic } from '../hooks/useAuthLogic';
import { useNavDrawer } from '../hooks/useNavDrawer';
import { NavDrawer } from './ui/NavDrawer';
import { AppBreadcrumbs } from './ui/AppBreadcrumbs';

export function CustomAppBar() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpTooltipActive, setHelpTooltipActive] = useState(false);

  const navigate = useNavigate();
  const theme = useTheme();

  const {
    token,
    environments,
    selectedEnv,
    setSelectedEnv,
    toggleHelpMode,
    helpModeActive,
    toastOpen,
    toastMessage,
    toastSeverity,
    showToast,
    closeToast,
  } = useAppStore();

  const {
    isLogged,
    handleLogin,
    logoutModalOpen,
    openLogoutModal,
    closeLogoutModal,
    handleConfirmLogout,
  } = useAuthLogic();

  const { drawerOpen, toggleDrawer } = useNavDrawer();

  const handleEnvChange = useCallback(
    async (env: string) => {
      setSelectedEnv(env);
      await handleLogin();
      navigate('/dashboard');
    },
    [setSelectedEnv, handleLogin, navigate],
  );

  const handleSettingsToggle = useCallback(() => {
    setSettingsOpen((prev) => !prev);
    if (helpModeActive) toggleHelpMode();
  }, [helpModeActive, toggleHelpMode]);

  const handleHelpToggle = useCallback(() => {
    toggleHelpMode();
    showToast(helpModeActive ? 'Modo de ayuda desactivado' : 'Modo de ayuda activado', 'success');
  }, [toggleHelpMode, helpModeActive, showToast]);

  const showHelpTooltip = useCallback(() => setHelpTooltipActive(true), []);
  const hideHelpTooltip = useCallback(() => setHelpTooltipActive(false), []);

  return (
    <Box sx={{ flexGrow: 1, mb: 3 }}>
      <AppBar sx={{ backgroundColor: theme.palette.background.paper }} position="static">
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={toggleDrawer(true)}
            sx={{ mr: 2, color: theme.palette.text.primary }}
          >
            <MenuIcon />
          </IconButton>

          <Logo open />

          <AppBreadcrumbs />

          <Box sx={{ flexGrow: 1 }} />

          {token && (
            <EnvSelector
              environments={environments}
              selectedEnv={selectedEnv}
              handleEnvChange={handleEnvChange}
            />
          )}

          <Tooltip
            title={helpModeActive && helpTooltipActive ? 'Ocultar ayuda' : 'Mostrar ayuda'}
            placement="bottom"
          >
            <IconButton
              color="inherit"
              onMouseEnter={showHelpTooltip}
              onMouseLeave={hideHelpTooltip}
              onClick={handleHelpToggle}
              sx={{
                mr: 1,
                height: '40px',
                display: { xs: 'none', sm: 'block' },
                ...(helpModeActive && {
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '50%',
                }),
              }}
            >
              <HelpOutlined sx={{ color: theme.palette.text.primary }} />
            </IconButton>
          </Tooltip>

          <ConnectionStatusChip isLogged={isLogged} />

          <HelpTooltip title="Abrir configuración de ambientes" placement="bottom">
            <IconButton
              color="inherit"
              onClick={handleSettingsToggle}
              sx={{ color: theme.palette.text.primary }}
            >
              <SettingsIcon />
            </IconButton>
          </HelpTooltip>

          {!isLogged ? (
            <Button onClick={handleLogin}>Login</Button>
          ) : (
            <>
              <Tooltip title="Refrescar token de sesión">
                <IconButton sx={{ color: theme.palette.text.primary }} onClick={handleLogin}>
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
              <Button sx={{ color: theme.palette.text.primary }} onClick={openLogoutModal}>
                Logout
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>

      <NavDrawer open={drawerOpen} onClose={toggleDrawer(false)} />
      <SettingsPanel open={settingsOpen} onClose={handleSettingsToggle} />
      <LogoutConfirmationDialog
        open={logoutModalOpen}
        onClose={closeLogoutModal}
        onConfirm={handleConfirmLogout}
      />
      <LoginToast
        open={toastOpen}
        message={toastMessage}
        severity={toastSeverity as 'error' | 'success' | undefined}
        onClose={closeToast}
      />
    </Box>
  );
}
