import React, { useState, useMemo, useEffect } from 'react';
import Drawer from '@mui/material/Drawer';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { Snackbar, Alert } from '@mui/material';
import { useAppStore } from '../store';
import { SettingsPanelProps } from '../types/SettingsPanel';
import { ENV_PAGE_SIZE } from '../constants/settings';
import { validateAndNormalizeEnvs } from '../helpers/settings-utils';
import ConfigureEnvsTab from './SettingsPanel/ConfigureEnvTab';
import CurrentEnvTab from './SettingsPanel/CurrentEnvTab';
import { ConfirmDialog } from './ui/ConfirmationDialog';
import { JsonViewDialog } from './SettingsPanel/JsonViewDialog';
import { RenameDialog } from './SettingsPanel/RenameDialog';
import { useNavigate } from 'react-router-dom';

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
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
  const navigate = useNavigate();
  const { setToken } = useAppStore();

  const [toast, setToast] = useState<{
    open: boolean;
    message: string;
    severity: 'error' | 'success';
  } | null>(null);

  useEffect(() => {
    if (open) {
      if (visibleEnvKeys.length !== ENV_PAGE_SIZE && allEnvKeys.length > 0) {
        setVisibleEnvKeys(allEnvKeys.slice(0, ENV_PAGE_SIZE));
      }
      setViewingEnvKey(null);
      setPendingJson(null);
      setDroppedFileName(null);
      setClearAllDialogOpen(false);
      setReplaceConfirmOpen(false);
      setIsDeleteOpen(false);
      setEnvToDelete(null);
      setIsRenameOpen(false);
      setEnvToRename(null);
    }
  }, [open, allEnvKeys, visibleEnvKeys.length]);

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
      navigate(0);
    } catch (err: unknown) {
      console.error(err);
    }
  };

  const handleCloseJsonDialog = () => setViewingEnvKey(null);
  const handleConfirmClearAll = () => {
    setEnvironments({});
    setClearAllDialogOpen(false);
    sessionStorage.removeItem('token');
    setToken(null);
    navigate('/dashboard');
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
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        sx={{
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: '100%',
            maxWidth: 700,
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 24,
            top: 24,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
        <Box sx={{ p: 3, pt: 6, overflowY: 'auto', flexGrow: 1 }}>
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
              setEnvironments={setEnvironments}
              setSelectedEnv={setSelectedEnv}
              environments={environments}
              visibleEnvKeys={visibleEnvKeys}
              handleScroll={handleScroll}
            />
          )}

          {tab === 1 && (
            <ConfigureEnvsTab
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
              onDeleteEnvClick={handleDeleteEnv}
              onRenameEnvClick={handleOpenRename}
            />
          )}
        </Box>
      </Drawer>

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
