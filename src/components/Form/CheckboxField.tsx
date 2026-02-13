import { Stack, Typography, Switch, useTheme } from '@mui/material';
import React from 'react';

interface CheckBoxFieldProps {
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}

const CheckBoxField: React.FC<CheckBoxFieldProps> = ({ value, onChange, disabled }) => {
  const theme = useTheme();
  const handleChange = (newValue: boolean) => {
    onChange(newValue);
  };

  return (
    <Stack direction="row" alignItems="center" gap={1} sx={{ maxWidth: 250 }}>
      <Typography
        variant="body2"
        fontWeight={value ? 400 : 700}
        color={value ? theme.palette.text.secondary : 'primary'}
      >
        Falso
      </Typography>
      <Switch
        checked={value}
        onChange={(e) => handleChange(e.target.checked)}
        disabled={disabled}
      />
      <Typography
        variant="body2"
        fontWeight={value ? 700 : 400}
        color={value ? 'primary' : theme.palette.text.secondary}
      >
        Verdadero
      </Typography>
    </Stack>
  );
};

export default CheckBoxField;
