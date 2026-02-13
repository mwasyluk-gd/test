import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Button,
  Divider,
  CardActionArea,
  Stack,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import DnsIcon from '@mui/icons-material/Dns';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import HistoryIcon from '@mui/icons-material/History';
import TuneIcon from '@mui/icons-material/Tune';
import { HelpTooltip } from '../components/ui/HelpTooltip';
import { getAuthToken } from '../apis/auth-api';
import { Approval, Article } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

interface ShortcutCardProps {
  icon: React.ReactElement;
  title: string;
  description: string;
  onClick?: () => void;
}

function ShortcutCard({ icon, title, description, onClick }: ShortcutCardProps) {
  return (
    <Card elevation={1}>
      <CardActionArea onClick={onClick}>
        <Stack
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            height: 225,
            width: 325,
          }}
          spacing={1}
          alignItems="center"
        >
          {icon}
          <Box>
            <Typography variant="h6" component="div">
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {description}
            </Typography>
          </Box>
        </Stack>
      </CardActionArea>
    </Card>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const environments = useAppStore((s) => s.environments);
  const setSelectedEnv = useAppStore((s) => s.setSelectedEnv);
  const selectedEnv = useAppStore((s) => s.selectedEnv);
  const allEnvKeys = useMemo(() => Object.keys(environments), [environments]);
  const hasEnvironments = allEnvKeys.length > 0;
  const envsToShow = allEnvKeys.slice(0, 4);
  const { setToken } = useAppStore();

  const handleLogin = async () => {
    await getAuthToken();
    setToken(sessionStorage.getItem('token'));
  };

  const handleEnvChange = (env: string) => {
    setSelectedEnv(env);
    handleLogin();
    navigate('/dashboard');
  };

  return (
    <Box sx={{ p: 3, minHeight: '100dvh' }}>
      <Typography variant="h4" sx={{ mb: 1, fontWeight: 'bold' }}>
        Bienvenido
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        {hasEnvironments
          ? 'Crea una nueva operación o consulta el historial'
          : 'Comencemos por configurar tu primer ambiente.'}
      </Typography>

      <Grid container spacing={3} sx={{ justifyContent: 'center', mb: 4 }}>
        {!hasEnvironments && (
          <Grid>
            <Card elevation={0}>
              <CardContent>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
                  <InfoOutlinedIcon color="primary" sx={{ fontSize: 30 }} />
                  <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 500 }}>
                    Configura un ambiente para comenzar a operar.
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => navigate('/settings')}
                    startIcon={<TuneIcon />}
                  >
                    Ir a Configuración
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        )}

        <Box flexWrap={'wrap'} display={'flex'} gap={4}>
          {hasEnvironments && (
            <>
              <Box>
                <Typography variant="h6" sx={{ textAlign: 'start', mb: 2, fontWeight: 'bold' }}>
                  Ambientes Recientes
                </Typography>
                <Box>
                  <Grid width={'100%'} maxWidth={325} height={225}>
                    <HelpTooltip title="Estos son los últimos 3 ambientes que has usado. Haz clic para activarlos.">
                      <Card elevation={1} sx={{ width: 325, height: 225 }}>
                        <CardContent>
                          <List disablePadding>
                            {envsToShow.map((envName, index) => (
                              <React.Fragment key={envName}>
                                <ListItemButton
                                  onClick={() => handleEnvChange(envName)}
                                  selected={envName === selectedEnv}
                                >
                                  <ListItemIcon>
                                    <DnsIcon sx={{ color: theme.palette.text.secondary }} />
                                  </ListItemIcon>
                                  <ListItemText primary={envName} />
                                  <ChevronRightIcon sx={{ color: theme.palette.text.secondary }} />
                                </ListItemButton>
                                {index < envsToShow.length - 1 && <Divider />}
                              </React.Fragment>
                            ))}
                          </List>
                        </CardContent>
                      </Card>
                    </HelpTooltip>
                  </Grid>
                </Box>
              </Box>
            </>
          )}
          <Box justifyContent={'start'} maxWidth={'lg'}>
            <Typography variant="h6" sx={{ textAlign: 'start', mb: 2, fontWeight: 'bold' }}>
              Accesos directos
            </Typography>
            <Box justifyContent={'start'} gap={4} display={'flex'} flexWrap={'wrap'}>
              {!hasEnvironments && (
                <Grid height={225} sx={{ opacity: 0.5 }}>
                  <ShortcutCard
                    icon={
                      <NoteAddIcon fontSize="large" sx={{ color: theme.palette.primary.main }} />
                    }
                    title="Nueva Operación"
                    description="Inicia una nueva remesa o transacción."
                  />
                </Grid>
              )}
              {hasEnvironments && (
                <Grid width={'100%'} maxWidth={325}>
                  <HelpTooltip
                    title="Haz clic aquí para crear una nueva operación de remesa."
                    placement="bottom"
                  >
                    <ShortcutCard
                      icon={
                        <NoteAddIcon fontSize="large" sx={{ color: theme.palette.info.main }} />
                      }
                      title="Nueva Operación"
                      description="Inicia una nueva remesa o transacción."
                      onClick={() => navigate('/operation')}
                    />
                  </HelpTooltip>
                </Grid>
              )}

              {!hasEnvironments && (
                <Grid width={'100%'} maxWidth={325} sx={{ opacity: 0.5 }}>
                  <ShortcutCard
                    icon={<HistoryIcon fontSize="large" color="success" />}
                    title="Historial"
                    description="Consulta el historial de operaciones pasadas."
                  />
                </Grid>
              )}
              {hasEnvironments && (
                <Grid width={'100%'} maxWidth={325}>
                  <HelpTooltip
                    title="Haz clic aquí para abrir el historial de operaciones."
                    placement="bottom"
                  >
                    <ShortcutCard
                      icon={<HistoryIcon fontSize="large" color="success" />}
                      title="Historial"
                      description="Consulta el historial de operaciones pasadas."
                      onClick={() => navigate('/history')}
                    />
                  </HelpTooltip>
                </Grid>
              )}

              <Grid width={'100%'} maxWidth={325}>
                <HelpTooltip
                  title="Haz clic aquí para ir a la página de configuración."
                  placement="bottom"
                >
                  <ShortcutCard
                    icon={<TuneIcon fontSize="large" sx={{ color: 'warning.main' }} />}
                    title="Configuración"
                    description="Ajusta los parámetros de tus ambientes."
                    onClick={() => navigate('/settings')}
                  />
                </HelpTooltip>
              </Grid>
              {hasEnvironments && (
                <Grid width={'100%'} maxWidth={325}>
                  <HelpTooltip
                    title="Haz clic aquí para ir a la página de autorización de transacciones."
                    placement="bottom"
                  >
                    <ShortcutCard
                      icon={<Approval fontSize="large" color="secondary" />}
                      title="Autorizaciones"
                      description="Autoriza una o más transacciones por ID."
                      onClick={() => navigate('/authorizations')}
                    />
                  </HelpTooltip>
                </Grid>
              )}
              {hasEnvironments && (
                <Grid width={'100%'} maxWidth={325}>
                  <HelpTooltip title="Haz click aquí para ir a la Wiki." placement="bottom">
                    <ShortcutCard
                      icon={<Article fontSize="large" color="action" />}
                      title="Documentación"
                      description="Consultá la Wiki de la Interfaz de Remesas."
                      onClick={() => navigate('/wiki')}
                    />
                  </HelpTooltip>
                </Grid>
              )}
            </Box>
          </Box>
        </Box>
      </Grid>
    </Box>
  );
}
