import { Chip, useTheme } from '@mui/material';

export const ConnectionStatusChip: React.FC<{ isLogged: boolean }> = ({ isLogged }) => {
  const theme = useTheme();
  return (
    <Chip
      label={isLogged ? 'Conectado' : 'Desconectado'}
      color={isLogged ? 'success' : 'error'}
      size="small"
      sx={{
        mr: 2,
        display: { xs: 'none', sm: 'flex' },
        ...(isLogged
          ? {
              bgcolor: theme.palette.success.dark,
              color: theme.palette.success.main,
            }
          : { bgcolor: theme.palette.error.dark, color: theme.palette.error.main }),
      }}
    />
  );
};
