import {
  Stack,
  Autocomplete,
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Chip,
  useTheme,
} from '@mui/material';
import { useState, useEffect, useMemo } from 'react';
import { CurrentEnvTabProps } from '../../types/SettingsPanel';
import EditIcon from '@mui/icons-material/Edit';
import EnvEditorForm from './EnvEditorForm';
import { getAuthToken } from '../../apis/auth-api';
import { useAppStore } from '../../store';

export default function CurrentEnvTab({
  selectedEnv,
  setSelectedEnv,
  environments,
  setEnvironments,
  visibleEnvKeys,
  handleScroll,
}: CurrentEnvTabProps) {
  const [previewEnv, setPreviewEnv] = useState(selectedEnv);
  const [isEditing, setIsEditing] = useState(false);
  const theme = useTheme();
  const { setToken } = useAppStore();

  useEffect(() => {
    if (selectedEnv) {
      setPreviewEnv(selectedEnv);
    }
    setIsEditing(false);
  }, [selectedEnv]);

  const settingsToDisplay = useMemo(
    () => environments[previewEnv] || null,
    [environments, previewEnv],
  );

  const sortedVisibleEnvKeys = useMemo(() => {
    const keys = [...visibleEnvKeys];
    keys.sort((a, b) => {
      if (a === selectedEnv && b !== selectedEnv) return -1;
      if (b === selectedEnv && a !== selectedEnv) return 1;
      return a.localeCompare(b);
    });
    return keys;
  }, [visibleEnvKeys, selectedEnv]);

  const handleLogin = async () => {
    try {
      await getAuthToken();
      setToken(sessionStorage.getItem('token'));
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  const handleEnvChange = async (env: string) => {
    setSelectedEnv(env);
    await handleLogin();
  };

  const handleSaveSuccess = (newEnvName: string) => {
    setIsEditing(false);
    setPreviewEnv(newEnvName);
    handleEnvChange(newEnvName);
  };

  const handleActivateEnv = () => {
    handleEnvChange(previewEnv);
  };

  return (
    <>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        pt={2}
        mb={3}
        gap={2}
        flexWrap="wrap"
      >
        {!isEditing && (
          <>
            <Autocomplete
              options={sortedVisibleEnvKeys}
              value={previewEnv}
              onChange={(_, newValue) => {
                if (newValue) {
                  setPreviewEnv(newValue);
                }
              }}
              disableClearable
              size="small"
              slotProps={{
                listbox: { onScroll: handleScroll },
              }}
              renderOption={(props, option) => {
                const isActive = option === selectedEnv;
                if (isActive) {
                  return (
                    <Box
                      component="li"
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                      }}
                      {...props}
                      key={option}
                    >
                      {option}
                      <Chip
                        label={'Activo'}
                        color={'success'}
                        size="small"
                        sx={{
                          fontSize: 10,
                          py: 0,
                          ml: 1,
                          color: theme.palette.info.main,
                          display: 'flex',
                          bgcolor: theme.palette.info.dark,
                        }}
                      />
                    </Box>
                  );
                }
                return (
                  <li {...props} key={option}>
                    {option}
                  </li>
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Seleccionar Ambiente"
                  sx={{
                    minWidth: 250,
                  }}
                />
              )}
              sx={{ flexGrow: 1 }}
            />
            <Button
              color="info"
              variant="outlined"
              onClick={handleActivateEnv}
              sx={{ minWidth: '180px' }}
            >
              {previewEnv === selectedEnv ? 'Actualizar Ambiente' : 'Activar Ambiente'}
            </Button>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => setIsEditing(true)}
              sx={{ borderRadius: 2 }}
            >
              Editar
            </Button>
          </>
        )}
        {isEditing && (
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Editando: <strong>{previewEnv}</strong>
          </Typography>
        )}
      </Stack>

      {settingsToDisplay && !isEditing && (
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderColor: 'divider',
            backgroundColor: theme.palette.background.paper,
            boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.05)',
          }}
        >
          <Stack gap={1.5} alignItems="flex-start">
            {Object.entries(settingsToDisplay).map(([key, value]) => (
              <Box
                key={key}
                sx={{
                  display: 'flex',
                  width: '100%',
                  borderBottom: '1px dashed',
                  borderColor: 'divider',
                  pb: 1,
                  gap: 2,
                  '&:last-child': { borderBottom: 'none' },
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ color: theme.palette.text.primary, minWidth: '200px', fontWeight: 600 }}
                >
                  {key}:
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-word' }}>
                  {String(value)}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Paper>
      )}

      {isEditing && (
        <EnvEditorForm
          key={previewEnv}
          envName={previewEnv}
          initialData={settingsToDisplay}
          environments={environments}
          setEnvironments={setEnvironments}
          onCancel={() => setIsEditing(false)}
          onSaveAsSuccess={handleSaveSuccess}
        />
      )}

      {!settingsToDisplay && !isEditing && (
        <Paper
          variant="outlined"
          sx={{ p: 4, textAlign: 'center', borderRadius: 3, borderStyle: 'dashed' }}
        >
          <Typography color="error">No hay settings para el ambiente seleccionado.</Typography>
        </Paper>
      )}
    </>
  );
}
