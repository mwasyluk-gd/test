import { Stack, Typography, Paper, useTheme } from '@mui/material';

export const ActionsList = ({ actions }: { actions: { name?: string; url?: string }[] }) => {
  const theme = useTheme();
  if (!actions || actions.length === 0) return null;
  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        background: 'warning.dark',
        mb: 1,
        border: `1px solid ${theme.palette.warning.main}`,
      }}
    >
      <Typography
        variant="body2"
        fontWeight={600}
        mb={1}
        sx={{ textAlign: 'left', color: 'warning.main' }}
      >
        Acciones:
      </Typography>
      <Stack direction="column" gap={0.5}>
        {actions.map((action, idx) => (
          <Stack key={idx} direction="row" alignItems="center" gap={1}>
            <Typography variant="body2" fontWeight={700} color="warning.main">
              {action.name}
            </Typography>
            {action.url ? (
              <Typography variant="body2" color="text.secondary">
                {action.url}
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No hay URL
              </Typography>
            )}
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
};
