import { Stack, TextField, Button, Typography, Box } from '@mui/material';
import { useState, useEffect } from 'react';
import SaveIcon from '@mui/icons-material/Save';
import SaveAsIcon from '@mui/icons-material/SaveAs';
import CancelIcon from '@mui/icons-material/Cancel';
import { getAuthToken } from '../../apis/auth-api';
import { useAppStore } from '../../store';
import { useNavigate } from 'react-router-dom';

interface EnvEditorFormProps {
  envName: string;
  initialData: Record<string, string> | null;
  environments: Record<string, any>;
  setEnvironments: (envs: Record<string, any>) => void;
  onCancel: () => void;
  onSaveAsSuccess: (newEnvName: string) => void;
}

export default function EnvEditorForm({
  envName,
  initialData,
  environments,
  setEnvironments,
  onCancel,
  onSaveAsSuccess,
}: EnvEditorFormProps) {
  const [editableEnvName, setEditableEnvName] = useState(envName);
  const [nameError, setNameError] = useState('');
  const [editableEnv, setEditableEnv] = useState<Record<string, string> | null>(null);
  const [showSaveAs, setShowSaveAs] = useState(false);
  const [newEnvName, setNewEnvName] = useState('');
  const [saveAsError, setSaveAsError] = useState('');
  const { setToken } = useAppStore();
  const navigate = useNavigate();

  useEffect(() => {
    setEditableEnv(initialData ? { ...initialData } : null);
    setEditableEnvName(envName);
  }, [initialData, envName]);

  const handleEditChange = (key: string, newValue: string) => {
    setEditableEnv((prev) => (prev ? { ...prev, [key]: newValue } : null));
  };

  const handleSave = () => {
    if (!editableEnv) return;

    const newName = editableEnvName.trim();
    const oldName = envName;

    if (!newName) {
      setNameError('El nombre no puede estar vacío.');
      return;
    }
    if (newName !== oldName && environments[newName]) {
      setNameError('Ese nombre de ambiente ya existe.');
      return;
    }

    const newEnvs = { ...environments };
    if (newName !== oldName) {
      delete newEnvs[oldName];
    }
    newEnvs[newName] = editableEnv;

    setEnvironments(newEnvs);
    onSaveAsSuccess(newName);
  };

  const handleSaveAs = async () => {
    if (!newEnvName) {
      setSaveAsError('El nombre no puede estar vacío.');
      return;
    }
    if (environments[newEnvName]) {
      setSaveAsError('Ese nombre de ambiente ya existe.');
      return;
    }
    if (!editableEnv) return;

    const handleLogin = async () => {
      try {
        await getAuthToken();
        setToken(sessionStorage.getItem('token'));
      } catch (error) {
        console.error('Login failed', error);
      }
    };

    const newEnvs = { ...environments, [newEnvName]: editableEnv };
    setEnvironments(newEnvs);
    await handleLogin();
    navigate('/dashboard');
    onSaveAsSuccess(newEnvName);
  };

  if (!editableEnv) {
    return (
      <Typography color="error" mb={2}>
        No se pueden editar datos de ambiente inválidos.
      </Typography>
    );
  }

  return (
    <Stack gap={2} mb={2} alignItems="flex-start">
      <TextField
        id="ambientName"
        label="Nombre del Ambiente"
        value={editableEnvName}
        onChange={(e) => {
          setEditableEnvName(e.target.value);
          setNameError('');
        }}
        error={!!nameError}
        helperText={nameError}
        variant="outlined"
        size="small"
        fullWidth
      />

      {Object.entries(editableEnv).map(([key, value]) => (
        <TextField
          key={key}
          label={key}
          value={value}
          onChange={(e) => handleEditChange(key, e.target.value)}
          variant="outlined"
          size="small"
          fullWidth
        />
      ))}

      <Box display={'flex'} gap={2} pb={2} pt={2}>
        <Button variant="contained" color="primary" startIcon={<SaveIcon />} onClick={handleSave}>
          Guardar Cambios
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<SaveAsIcon />}
          onClick={() => setShowSaveAs(!showSaveAs)}
        >
          Guardar Como...
        </Button>
        <Button variant="outlined" color="error" startIcon={<CancelIcon />} onClick={onCancel}>
          Cancelar
        </Button>
      </Box>

      {showSaveAs && (
        <Stack
          gap={1}
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            p: 2,
            width: '80%',
          }}
        >
          <Typography fontSize={16} variant="subtitle2">
            Guardar como nuevo ambiente
          </Typography>
          <Box display={'flex'} gap={2}>
            <TextField
              label="Nombre"
              value={newEnvName}
              onChange={(e) => {
                setNewEnvName(e.target.value);
                setSaveAsError('');
              }}
              error={!!saveAsError}
              helperText={saveAsError}
              size="small"
              sx={{ width: '75%' }}
            />
            <Button
              variant="contained"
              onClick={handleSaveAs}
              color="success"
              startIcon={<SaveIcon />}
              sx={{ alignSelf: 'flex-start' }}
            >
              Guardar
            </Button>
          </Box>
        </Stack>
      )}
    </Stack>
  );
}
