import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from '@mui/material';

interface RenameDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (newName: string) => void;
  currentName: string | null;
  title?: string;
  confirmText?: string;
}

export function RenameDialog({
  open,
  onClose,
  onConfirm,
  currentName,
  title = 'Renombrar Ambiente',
  confirmText = 'Renombrar',
}: RenameDialogProps) {
  const [name, setName] = useState('');

  useEffect(() => {
    if (open) {
      setName(currentName || '');
    }
  }, [open, currentName]);

  const handleConfirmClick = () => {
    if (name.trim()) {
      onConfirm(name.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleConfirmClick();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} aria-labelledby="rename-dialog-title">
      <DialogTitle id="rename-dialog-title">{title}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Nuevo nombre"
          type="text"
          fullWidth
          variant="standard"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          sx={{ mt: 1 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button
          onClick={handleConfirmClick}
          variant="contained"
          disabled={!name.trim() || name.trim() === currentName}
        >
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
