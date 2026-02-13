import React from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { useTheme } from '@mui/material/styles';
import { LoginToastProps } from '../../types/AppHeader';

export const LoginToast: React.FC<LoginToastProps> = ({ open, message, severity, onClose }) => {
  const theme = useTheme();

  if (!severity || !message) {
    return null;
  }

  return (
    <Snackbar
      open={open}
      autoHideDuration={3000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert
        onClose={onClose}
        severity={severity}
        sx={{
          width: '100%',
          color: theme.palette.text.primary,
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};
