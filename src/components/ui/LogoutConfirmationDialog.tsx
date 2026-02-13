import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { LogoutOutlined } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { darken } from '@mui/material';
import React from 'react';

interface LogoutConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const LogoutConfirmationDialog: React.FC<LogoutConfirmationDialogProps> = ({
  open,
  onClose,
  onConfirm,
}) => {
  const theme = useTheme();

  const buttonStyle = {
    flex: 1,
    maxWidth: 100,
    borderRadius: 25,
    fontWeight: 'bold',
    textTransform: 'none',
    transition: '.4s all',
    ':hover': {
      boxShadow: ' 0px 10px 50px -12px #00000040',
    },
  };

  const cancelButtonSx = {
    ...buttonStyle,
    border: '1px solid',
    borderColor: theme.palette.primary.main,
    color: theme.palette.primary.main,
    bgcolor: 'transparent',
  };

  const confirmButtonSx = {
    ...buttonStyle,
    maxWidth: '50px',
    bgcolor: theme.palette.error.main,
    color: theme.palette.common.white,
    ':hover': {
      bgcolor: darken(theme.palette.error.main, 0.3),
    },
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="logout-dialog-title"
      aria-describedby="logout-dialog-description"
      slotProps={{
        paper: {
          sx: { borderRadius: '16px' },
        },
      }}
    >
      <DialogContent sx={{ textAlign: 'center', pt: 4, pb: 2 }}>
        <LogoutOutlined sx={{ fontSize: 60, color: theme.palette.error.main, mb: 2 }} />
        <Typography
          variant="h5"
          component="h2"
          sx={{ fontWeight: 'bold', mb: 1 }}
          id="logout-dialog-title"
        >
          Confirmar Cierre de Sesión
        </Typography>
        <DialogContentText
          id="logout-dialog-description"
          sx={{ color: theme.palette.text.secondary, lineHeight: 1.5 }}
        >
          ¿Estás seguro que deseas cerrar la sesión actual?
          <br /> Tendrás que volver a iniciar sesión para operar.
        </DialogContentText>
      </DialogContent>

      <Divider sx={{ mx: 3, borderColor: 'rgba(0, 0, 0, 0.12)' }} />

      <DialogActions sx={{ justifyContent: 'center', p: 3, gap: 2 }}>
        <Button onClick={onClose} sx={cancelButtonSx}>
          Cancelar
        </Button>
        <Button onClick={onConfirm} color="primary" autoFocus sx={confirmButtonSx}>
          Si
        </Button>
      </DialogActions>
    </Dialog>
  );
};
