import { Autocomplete, Box, TextField, Typography, useTheme } from '@mui/material';
import { EnvSelectorProps } from '../../types/AppHeader';

export const EnvSelector: React.FC<EnvSelectorProps> = ({
  environments,
  selectedEnv,
  handleEnvChange,
}) => {
  const theme = useTheme();

  return (
    <>
      <Typography
        variant="body2"
        sx={{
          display: { xs: 'none', lg: 'block' },
          mr: 2,
          color: theme.palette.text.primary,
        }}
      >
        Ambiente:{' '}
      </Typography>
      <Box
        sx={{
          display: { xs: 'none', lg: 'flex' },
          alignItems: 'center',
          mr: 2,
        }}
      >
        <Autocomplete
          value={selectedEnv}
          onChange={(_event, newValue: string | null) => {
            if (newValue) {
              handleEnvChange(newValue);
            }
          }}
          options={Object.keys(environments)}
          getOptionLabel={(option) => option}
          disableClearable
          size="small"
          sx={{
            width: { xs: 150, md: 200 },
            bgcolor: theme.palette.background.paper,
            borderRadius: 1,
            '& .MuiInputBase-root': {
              height: '40px',
              fontSize: '0.875rem',
              borderColor: 'white',
            },
          }}
          renderOption={(props, option) => (
            <Box component="li" sx={{ fontSize: '0.875rem' }} {...props}>
              {option}
            </Box>
          )}
          renderInput={(params) => (
            <TextField {...params} placeholder="Ambiente..." size="small" variant="outlined" />
          )}
        />
      </Box>
    </>
  );
};
