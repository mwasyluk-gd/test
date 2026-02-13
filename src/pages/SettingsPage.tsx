import React, { useState, useMemo } from 'react';
import { Typography, Tabs, Tab, Container, Snackbar, Alert } from '@mui/material';
import { useAppStore } from '../store';
import CurrentEnvTab from '../components/SettingsPanel/CurrentEnvTab';
import ConfigureEnvsTab from '../components/SettingsPanel/ConfigureEnvTab';
import { JsonViewDialog } from '../components/SettingsPanel/JsonViewDialog';
import { ConfirmDialog } from '../components/ui/ConfirmationDialog';
import { RenameDialog } from '../components/SettingsPanel/RenameDialog';
import { validateAndNormalizeEnvs } from '../helpers/settings-utils';
import { ENV_PAGE_SIZE } from '../constants/settings';
import { useTheme } from '@mui/material/styles';

export function SettingsPage() {
  const theme = useTheme();
  const environments = useAppStore((s) => s.environments);
  const setEnvironments = useAppStore((s) => s.setEnvironments);
  const selectedEnv = useAppStore((s) => s.selectedEnv);
  const setSelectedEnv = useAppStore((s) => s.setSelectedEnv);
  const deleteEnvironment = useAppStore((s) => s.deleteEnvironment);
  const renameEnvironment = useAppStore((s) => s.renameEnvironment);
  const [tab, setTab] = useState(0);
  const allEnvKeys = useMemo(() => Object.keys(environments), [environments]);
  const [visibleEnvKeys, setVisibleEnvKeys] = useState(() => allEnvKeys.slice(0, ENV_PAGE_SIZE));
  const [viewingEnvKey, setViewingEnvKey] = useState<string | null>(null);
  const [pendingJson, setPendingJson] = useState<string | null>(null);
  const [droppedFileName, setDroppedFileName] = useState<string | null>(null);
  const [clearAllDialogOpen, setClearAllDialogOpen] = useState(false);
  const [replaceConfirmOpen, setReplaceConfirmOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [envToDelete, setEnvToDelete] = useState<string | null>(null);
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [envToRename, setEnvToRename] = useState<string | null>(null);

  const [toast, setToast] = useState<{
    open: boolean;
    message: string;
    severity: 'error' | 'success';
  } | null>(null);

  const handleChangeTab = (_event: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
  };

  const handleScroll = (event: React.SyntheticEvent) => {
    const listbox = event.currentTarget;
    if (
      listbox.scrollTop + listbox.clientHeight >= listbox.scrollHeight - 100 &&
      visibleEnvKeys.length < allEnvKeys.length
    ) {
      const newPage = Math.ceil(visibleEnvKeys.length / ENV_PAGE_SIZE) + 1;
      const newKeys = allEnvKeys.slice(0, newPage * ENV_PAGE_SIZE);
      setVisibleEnvKeys(newKeys);
    }
  };

  const handleImport = (mode: 'add' | 'replace') => {
    if (!pendingJson) return;
    try {
      const parsed = validateAndNormalizeEnvs(pendingJson, droppedFileName);
      if (mode === 'replace') setEnvironments(parsed);
      else setEnvironments({ ...environments, ...parsed });
      setPendingJson(null);
      setDroppedFileName(null);
    } catch (err: unknown) {
      console.error(err);
      setToast({
        open: true,
        message: `Error al importar: ${err instanceof Error ? err.message : 'Error desconocido'}`,
        severity: 'error',
      });
    }
  };

  const handleCloseJsonDialog = () => setViewingEnvKey(null);
  const handleConfirmClearAll = () => {
    setEnvironments({});
    setClearAllDialogOpen(false);
  };
  const handleConfirmReplace = () => {
    handleImport('replace');
    setReplaceConfirmOpen(false);
  };

  const handleDeleteEnv = (envKey: string) => {
    setEnvToDelete(envKey);
    setIsDeleteOpen(true);
  };
  const handleCloseDelete = () => {
    setIsDeleteOpen(false);
    setEnvToDelete(null);
  };

  const handleConfirmDelete = () => {
    if (envToDelete) {
      if (envToDelete) {
        setToast({
          open: true,
          message: `"El ambiente ${envToDelete} fué eliminado correctamente".`,
          severity: 'success',
        });
      }
      deleteEnvironment(envToDelete);
    }
    handleCloseDelete();
  };

  const handleOpenRename = (envKey: string) => {
    setEnvToRename(envKey);
    setIsRenameOpen(true);
  };
  const handleCloseRename = () => {
    setIsRenameOpen(false);
    setEnvToRename(null);
  };
  const handleConfirmRename = (newKey: string) => {
    if (!envToRename) return;

    const success = renameEnvironment(envToRename, newKey);

    if (!success) {
      setToast({
        open: true,
        message: `Error: El nombre "${newKey}" ya existe.`,
        severity: 'error',
      });
    } else {
      setToast({ open: true, message: `Ambiente renombrado a "${newKey}".`, severity: 'success' });
    }
    handleCloseRename();
  };

  return (
    <>
      <Container
        sx={{ borderRadius: 1, backgroundColor: theme.palette.background.paper, py: 4 }}
        maxWidth="md"
      >
        <Typography variant="h4" component="h1" gutterBottom>
          Configuración
        </Typography>

        <Tabs
          value={tab}
          onChange={handleChangeTab}
          sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Ambiente actual" />
          <Tab label="Configurar ambientes" />
        </Tabs>

        {tab === 0 && (
          <CurrentEnvTab
            selectedEnv={selectedEnv ?? ''}
            setSelectedEnv={setSelectedEnv}
            environments={environments}
            setEnvironments={setEnvironments}
            visibleEnvKeys={visibleEnvKeys}
            handleScroll={handleScroll}
          />
        )}

        {tab === 1 && (
          <ConfigureEnvsTab
            onDeleteEnvClick={handleDeleteEnv}
            onRenameEnvClick={handleOpenRename}
            environments={environments}
            setEnvironments={setEnvironments}
            selectedEnv={selectedEnv ?? ''}
            allEnvKeys={allEnvKeys}
            visibleEnvKeys={visibleEnvKeys}
            handleScroll={handleScroll}
            onViewJsonClick={(envKey) => setViewingEnvKey(envKey)}
            onClearAllClick={() => setClearAllDialogOpen(true)}
            onReplaceConfirmClick={() => setReplaceConfirmOpen(true)}
            pendingJson={pendingJson}
            setPendingJson={setPendingJson}
            droppedFileName={droppedFileName}
            setDroppedFileName={setDroppedFileName}
            handleImport={handleImport}
          />
        )}
      </Container>

      <JsonViewDialog
        open={!!viewingEnvKey}
        onClose={handleCloseJsonDialog}
        envKey={viewingEnvKey}
        environments={environments}
      />
      <ConfirmDialog
        open={clearAllDialogOpen}
        onClose={() => setClearAllDialogOpen(false)}
        onConfirm={handleConfirmClearAll}
        title="Confirmar Eliminación"
        message="¿Estás seguro que deseas eliminar TODOS los ambientes? Esta acción no se puede deshacer."
        confirmText="Eliminar Todo"
        confirmColor="error"
      />
      <ConfirmDialog
        open={replaceConfirmOpen}
        onClose={() => setReplaceConfirmOpen(false)}
        onConfirm={handleConfirmReplace}
        title="Confirmar Reemplazo"
        message="¿Estás seguro que deseas reemplazar TODOS los ambientes actuales con el archivo cargado? Los ambientes que no estén en este archivo se perderán."
        confirmText="Reemplazar"
      />
      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        title="Confirmar Eliminación"
        message={`¿Estás seguro que deseas eliminar el ambiente "${envToDelete}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        confirmColor="error"
      />

      <RenameDialog
        open={isRenameOpen}
        onClose={handleCloseRename}
        onConfirm={handleConfirmRename}
        currentName={envToRename}
      />

      <Snackbar
        open={toast?.open}
        autoHideDuration={6000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setToast(null)}
          severity={toast?.severity || 'info'}
          sx={{ width: '100%' }}
        >
          {toast?.message}
        </Alert>
      </Snackbar>
    </>
  );
}
