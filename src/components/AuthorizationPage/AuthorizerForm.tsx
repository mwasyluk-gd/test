import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  IconButton,
  Typography,
  Paper,
  Stack,
  Snackbar,
  Alert,
  InputAdornment,
  Divider,
  Tooltip,
  useTheme,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SendIcon from '@mui/icons-material/Send';
import CheckIcon from '@mui/icons-material/Check';
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { authorizeTransactions } from '../../apis/api-helper';
import { TransactionField } from '../../types/Authorizations';
import { UUID_REGEX } from '../../constants/authorizations';

export const AuthorizerForm = () => {
  const theme = useTheme();
  const [fields, setFields] = useState<TransactionField[]>([
    { value: '', isConfirmed: false, error: false },
  ]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'warning';
    message: string;
  } | null>(null);

  const handleIdChange = (index: number, newValue: string) => {
    const newFields = [...fields];
    if (!newFields[index].isConfirmed) {
      newFields[index].value = newValue;
      newFields[index].error = false;
      setFields(newFields);
    }
  };

  const confirmField = (index: number) => {
    const newFields = [...fields];
    const item = newFields[index];

    if (!item.value.trim()) {
      item.error = true;
      setFeedback({ type: 'warning', message: 'El campo no puede estar vacío.' });
    } else if (!UUID_REGEX.test(item.value.trim())) {
      item.error = true;
      setFeedback({
        type: 'error',
        message: 'Formato inválido. Debe ser un UUID (ej: e474d1c9-...)',
      });
    } else {
      item.isConfirmed = true;
      item.error = false;
    }
    setFields(newFields);
  };

  const editField = (index: number) => {
    const newFields = [...fields];
    newFields[index].isConfirmed = false;
    setFields(newFields);
  };

  const addTransactionField = () => {
    setFields([...fields, { value: '', isConfirmed: false, error: false }]);
  };

  const removeTransactionField = (index: number) => {
    const newFields = fields.filter((_, i) => i !== index);
    setFields(newFields.length ? newFields : [{ value: '', isConfirmed: false, error: false }]);
  };

  const handlePaste = (event: React.ClipboardEvent, index: number) => {
    event.preventDefault();
    const pasteData = event.clipboardData.getData('text');

    const newItems = pasteData
      .split(/[\n,\s]+/)
      .map((id) => id.trim())
      .filter((id) => id.length > 0);

    if (newItems.length > 0) {
      const currentFields = [...fields];

      const newFieldsToAdd = newItems.map((val) => ({
        value: val,
        isConfirmed: UUID_REGEX.test(val),
        error: !UUID_REGEX.test(val),
      }));

      currentFields[index] = newFieldsToAdd[0];

      const rest = newFieldsToAdd.slice(1);
      setFields([...currentFields, ...rest]);
    }
  };

  const handleAuthorize = async () => {
    const validIds = fields
      .filter((f) => f.isConfirmed && f.value.trim() !== '')
      .map((f) => f.value.trim());

    if (validIds.length === 0) {
      setFeedback({
        type: 'error',
        message: 'Debés confirmar al menos una transacción válida (botón check) antes de enviar.',
      });
      return;
    }

    const unconfirmedCount = fields.filter((f) => !f.isConfirmed && f.value.trim() !== '').length;
    if (unconfirmedCount > 0) {
      const confirm = window.confirm(
        `Tenés ${unconfirmedCount} transacciones sin confirmar que serán ignoradas. ¿Deseás continuar?`,
      );
      if (!confirm) return;
    }

    setLoading(true);
    try {
      await authorizeTransactions(validIds);
      setFeedback({
        type: 'success',
        message: `Se autorizaron ${validIds.length} transacciones correctamente.`,
      });
      setFields([{ value: '', isConfirmed: false, error: false }]);
    } catch (error) {
      setFeedback({
        type: 'error',
        message: 'Ocurrió un error al autorizar. Consultá la consola.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 600, margin: '0 auto', p: 2 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom color="primary">
          Autorización manual
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Ingresá el ID, confirmalo con el botón{' '}
          <CheckIcon sx={{ verticalAlign: 'middle', color: 'secondary' }} fontSize="inherit" /> y
          luego enviá.
        </Typography>

        <Stack spacing={2}>
          {fields.map((field, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="caption" sx={{ width: 20, color: 'text.disabled' }}>
                {index + 1}.
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e474d1c9-0de4-499e-823c-98b06d17e09d"
                value={field.value}
                disabled={field.isConfirmed}
                error={field.error}
                helperText={field.error ? 'Formato UUID inválido' : ''}
                onChange={(e) => handleIdChange(index, e.target.value)}
                onPaste={(e) => handlePaste(e, index)}
                InputProps={{
                  sx: field.isConfirmed
                    ? {
                        backgroundColor: 'success.dark',
                        '& .MuiInputBase-input.Mui-disabled': {
                          WebkitTextFillColor: theme.palette.success.main,
                          fontWeight: 500,
                        },
                      }
                    : {},
                  endAdornment: (
                    <InputAdornment position="end">
                      {field.isConfirmed ? (
                        <Stack direction="row" alignItems="center">
                          <Tooltip title="Confirmado correctamente">
                            <CheckCircleIcon color="success" sx={{ mr: 1 }} />
                          </Tooltip>
                          <Tooltip title="Editar">
                            <IconButton
                              onClick={() => editField(index)}
                              size="small"
                              color="primary"
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      ) : (
                        <Tooltip title="Confirmar formato">
                          <IconButton
                            onClick={() => confirmField(index)}
                            size="small"
                            color={field.value ? 'primary' : 'default'}
                          >
                            <CheckIcon
                              sx={{ verticalAlign: 'middle', color: theme.palette.text.primary }}
                              fontSize="inherit"
                            />
                          </IconButton>
                        </Tooltip>
                      )}

                      {fields.length > 1 && (
                        <Tooltip title="Eliminar fila">
                          <IconButton
                            onClick={() => removeTransactionField(index)}
                            edge="end"
                            color="error"
                            size="small"
                            sx={{ ml: 0.5 }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          ))}
        </Stack>

        <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
          <Button
            startIcon={<AddIcon />}
            onClick={addTransactionField}
            variant="outlined"
            fullWidth
          >
            Agregar fila
          </Button>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Button
          variant="contained"
          color="primary"
          fullWidth
          size="large"
          onClick={handleAuthorize}
          disabled={loading}
          startIcon={loading ? null : <SendIcon />}
        >
          {loading ? 'Procesando...' : `Autorizar Transacciones`}
        </Button>
      </Paper>

      <Snackbar
        open={!!feedback}
        autoHideDuration={6000}
        onClose={() => setFeedback(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setFeedback(null)}
          severity={feedback?.type as any}
          sx={{ width: '100%' }}
          variant="filled"
        >
          {feedback?.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
