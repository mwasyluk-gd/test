import { Paper, Typography } from '@mui/material';

export function NoToken() {
  return (
    <Paper sx={{ p: 4, maxWidth: 500, margin: '48px auto', textAlign: 'center' }}>
      <Typography variant="h5" gutterBottom>
        Debes loguearte antes de continuar
      </Typography>
      <Typography color="text.secondary">Por favor, haz click en el login.</Typography>
    </Paper>
  );
}
