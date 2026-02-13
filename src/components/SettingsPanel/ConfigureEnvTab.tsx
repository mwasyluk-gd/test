import {
  Stack,
  CircularProgress,
  Typography,
  Button,
  Box,
  lighten,
  Autocomplete,
  TextField,
  Paper,
  List,
  ListItem,
  IconButton,
  ListItemText,
  Divider,
  Pagination,
} from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import React, { useState, useEffect, useMemo } from 'react';
import { FilterOptions, LIST_ROWS_PER_PAGE } from '../../constants/settings';
import { downloadJson, validateAndNormalizeEnvs } from '../../helpers/settings-utils';
import { ConfigureEnvsTabProps } from '../../types/SettingsPanel';
import { useTheme } from '@mui/material/styles';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';

export default function ConfigureEnvsTab({
  environments,
  selectedEnv,
  allEnvKeys,
  visibleEnvKeys,
  handleScroll,
  onViewJsonClick,
  onClearAllClick,
  onReplaceConfirmClick,
  pendingJson,
  setPendingJson,
  droppedFileName,
  setDroppedFileName,
  handleImport,
  onDeleteEnvClick,
  onRenameEnvClick,
}: ConfigureEnvsTabProps) {
  const [jsonInput, setJsonInput] = useState('');
  const [error, setError] = useState('');
  const [filterTab1, setFilterTab1] = useState<string>(FilterOptions.ShowAll);
  const [listPage, setListPage] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    if (!pendingJson) {
      setError('');
    }
  }, [pendingJson]);

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    setJsonInput(e.clipboardData.getData('text'));
  };

  const handleSave = () => {
    if (!jsonInput) return;
    setError('');
    setPendingJson(jsonInput);
    setDroppedFileName('JSON Pegado');
    setJsonInput('');
  };

  const handleCancelImport = () => {
    setPendingJson(null);
    setDroppedFileName(null);
    setError('');
  };

  const handleExportAll = () => {
    downloadJson(environments, 'environments.json');
  };

  const handleExportSingle = (envKey: string) => {
    if (!environments[envKey]) return;
    downloadJson(environments[envKey], envKey);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (processing || pendingJson) return;
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (processing || pendingJson) return;

    setError('');
    setPendingJson(null);
    setDroppedFileName(null);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type !== 'application/json') {
        setError('Error: El archivo debe ser de tipo .json');
        return;
      }

      setProcessing(true);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target && typeof event.target.result === 'string') {
          try {
            validateAndNormalizeEnvs(event.target.result, file.name);
            setPendingJson(event.target.result);
            setDroppedFileName(file.name);
          } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'JSON Inválido');
          }
        } else {
          setError('Error al leer el archivo');
        }
        setProcessing(false);
      };
      reader.onerror = () => {
        setError('Error al leer el archivo');
        setProcessing(false);
      };
      reader.readAsText(file);
    }
  };

  const envOptions = [FilterOptions.ShowAll, ...visibleEnvKeys];

  const envsToList = useMemo(() => {
    if (filterTab1 === FilterOptions.ShowAll) {
      return allEnvKeys;
    }
    if (allEnvKeys.includes(filterTab1)) {
      return [filterTab1];
    }
    return [];
  }, [filterTab1, allEnvKeys]);

  const isSelectedEnvVisible = useMemo(() => {
    return envsToList.includes(selectedEnv);
  }, [envsToList, selectedEnv]);

  const nonSelectedEnvsToList = useMemo(() => {
    return envsToList.filter((key) => key !== selectedEnv);
  }, [envsToList, selectedEnv]);

  const listCount = Math.ceil(nonSelectedEnvsToList.length / LIST_ROWS_PER_PAGE);
  const paginatedEnvs = useMemo(() => {
    const start = (listPage - 1) * LIST_ROWS_PER_PAGE;
    const end = start + LIST_ROWS_PER_PAGE;
    return nonSelectedEnvsToList.slice(start, end);
  }, [nonSelectedEnvsToList, listPage]);

  const handleListPageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setListPage(value);
  };

  const renderDropzoneContent = () => {
    if (processing) {
      return (
        <Stack alignItems="center" justifyContent="center" sx={{ height: 160 }}>
          <CircularProgress />
          <Typography color="text.secondary" sx={{ mt: 2 }}>
            Procesando...
          </Typography>
        </Stack>
      );
    }

    if (pendingJson) {
      return (
        <Stack alignItems="center" sx={{ pt: 2, pb: 1 }}>
          <InsertDriveFileOutlinedIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />
          <Typography variant="h6" sx={{ mt: 1, mb: 0.5, wordBreak: 'break-all' }} gutterBottom>
            {droppedFileName}
          </Typography>
          <Typography color="text.secondary" gutterBottom>
            ¿Cómo deseas importar estos ambientes?
          </Typography>
          <Stack
            direction="row"
            spacing={1}
            sx={{ justifyContent: 'center', mt: 2, mb: 1, width: '100%' }}
          >
            <Button variant="outlined" onClick={onReplaceConfirmClick}>
              Reemplazar actuales
            </Button>
            <Button variant="contained" onClick={() => handleImport('add')}>
              Añadir a la lista
            </Button>
          </Stack>
          <Button
            size="small"
            color="error"
            onClick={handleCancelImport}
            sx={{ textTransform: 'none' }}
          >
            Cancelar
          </Button>
        </Stack>
      );
    }

    return (
      <Stack alignItems="center" justifyContent="center" sx={{ height: 160 }}>
        <UploadFileOutlinedIcon sx={{ fontSize: 40, color: theme.palette.text.secondary }} />
        <Typography variant="h6" gutterBottom>
          Importar Configuración
        </Typography>
        <Typography color="text.secondary">
          Arrastra y suelta tu archivo <strong>`.json`</strong> aquí.
        </Typography>
      </Stack>
    );
  };

  return (
    <>
      <Box
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        sx={{
          border: `1px solid ${theme.palette.divider}`,
          borderColor: isDragging ? theme.palette.primary.main : theme.palette.text.secondary,
          borderRadius: 2,
          textAlign: 'center',
          backgroundColor: isDragging
            ? lighten(theme.palette.background.paper, 0.05)
            : theme.palette.background.paper,
          transition: 'background-color 0.2s, border-color 0.2s',
          mb: 1,
          pointerEvents: processing ? 'none' : 'auto',
          opacity: processing ? 0.7 : 1,
        }}
      >
        {renderDropzoneContent()}
      </Box>

      <details
        style={{
          marginTop: '8px',
          textAlign: 'left',
          opacity: pendingJson ? 0.5 : 1,
        }}
      >
        <summary
          style={{
            cursor: 'pointer',
            color: theme.palette.info.main,
            fontSize: '0.875rem',
            fontFamily: 'sans-serif',
            pointerEvents: pendingJson ? 'none' : 'auto',
          }}
        >
          Pegar JSON manualmente
        </summary>
        <textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          onPaste={handlePaste}
          rows={8}
          disabled={!!pendingJson}
          style={{
            color: theme.palette.text.primary,
            background: 'transparent',
            resize: 'vertical',
            width: '100%',
            fontFamily: 'monospace',
            marginTop: 8,
            padding: '8px',
            border: '1px solid #ccc',
            borderRadius: '4px',
          }}
        />
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={!jsonInput || !!pendingJson}
          sx={{
            mt: 1,
            color: theme.palette.common.white,
            backgroundColor: theme.palette.info.dark,
          }}
        >
          Confirmar JSON pegado
        </Button>
      </details>

      {error && (
        <Typography color="error" mb={1} sx={{ mt: 2, fontWeight: 500 }}>
          {error}
        </Typography>
      )}

      <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
        <Button
          variant="outlined"
          onClick={handleExportAll}
          startIcon={<FileDownloadOutlinedIcon />}
        >
          Exportar todo
        </Button>
        <Button
          variant="outlined"
          color="error"
          onClick={onClearAllClick}
          startIcon={<DeleteSweepIcon />}
        >
          Limpiar todo
        </Button>
      </Stack>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mt={2} mb={1}>
        <Typography variant="subtitle2">Ambientes actuales:</Typography>
        <Autocomplete
          options={envOptions}
          value={filterTab1}
          onChange={(_, newValue) => {
            setFilterTab1(newValue || FilterOptions.ShowAll);
            setListPage(1);
          }}
          disableClearable
          size="small"
          slotProps={{
            listbox: { onScroll: handleScroll },
          }}
          renderInput={(params) => (
            <TextField {...params} label="Filtrar ambiente" sx={{ minWidth: 250 }} />
          )}
        />
      </Stack>
      <Paper elevation={2}>
        <List>
          {isSelectedEnvVisible && (
            <>
              <ListItem
                secondaryAction={
                  <Stack direction="row" spacing={0.5}>
                    <IconButton
                      color="primary"
                      edge="end"
                      aria-label="rename-env"
                      onClick={() => onRenameEnvClick(selectedEnv)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      color="error"
                      edge="end"
                      aria-label="delete-env"
                      onClick={() => onDeleteEnvClick(selectedEnv)}
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                    <IconButton
                      color="primary"
                      edge="end"
                      aria-label="export-json"
                      onClick={() => handleExportSingle(selectedEnv)}
                    >
                      <FileDownloadOutlinedIcon />
                    </IconButton>
                    <IconButton
                      color="secondary"
                      edge="end"
                      aria-label="view-json"
                      onClick={() => onViewJsonClick(selectedEnv)}
                    >
                      <VisibilityOutlined />
                    </IconButton>
                  </Stack>
                }
              >
                <Box
                  component="span"
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: 'info.light',
                    mr: 1.5,
                    flexShrink: 0,
                  }}
                />
                <ListItemText primary={selectedEnv} />
              </ListItem>
              {paginatedEnvs.length > 0 && <Divider component="li" />}
            </>
          )}

          {paginatedEnvs.map((envKey, index) => {
            const isLast = index === paginatedEnvs.length - 1;

            return (
              <React.Fragment key={envKey}>
                <ListItem
                  secondaryAction={
                    <Stack direction="row" spacing={0.5}>
                      <IconButton
                        color="primary"
                        edge="end"
                        aria-label="rename-env"
                        onClick={() => onRenameEnvClick(envKey)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        edge="end"
                        aria-label="delete-env"
                        onClick={() => onDeleteEnvClick(envKey)}
                      >
                        <DeleteOutlineIcon />
                      </IconButton>
                      <IconButton
                        color="primary"
                        edge="end"
                        aria-label="export-json"
                        onClick={() => handleExportSingle(envKey)}
                      >
                        <FileDownloadOutlinedIcon />
                      </IconButton>
                      <IconButton
                        color="secondary"
                        edge="end"
                        aria-label="view-json"
                        onClick={() => onViewJsonClick(envKey)}
                      >
                        <VisibilityOutlined />
                      </IconButton>
                    </Stack>
                  }
                >
                  <ListItemText primary={envKey} />
                </ListItem>
                {!isLast && <Divider component="li" />}
              </React.Fragment>
            );
          })}

          {envsToList.length === 0 && (
            <ListItem>
              <ListItemText primary="No se encontraron ambientes." />
            </ListItem>
          )}
        </List>
      </Paper>
      {listCount > 1 && (
        <Stack
          alignItems="center"
          sx={{
            p: 2,
            borderTop: 1,
            borderColor: 'divider',
            background: '#f8fafc',
          }}
        >
          <Pagination
            count={listCount}
            page={listPage}
            onChange={handleListPageChange}
            color="primary"
          />
        </Stack>
      )}
    </>
  );
}
