import { FormHelperText, MenuItem, Select, useTheme } from '@mui/material';
import React, { useMemo } from 'react';

export type ValidValue = { id: string; name: string };

interface SelectFieldProps {
  fieldId?: string;
  value: string | '';
  onChange: (value: ValidValue) => void;
  validValues: ValidValue[];
  disabled?: boolean;
  placeholder?: string;
  sx?: object;
  error?: boolean;
  helperText?: string;
}

const SelectField: React.FC<SelectFieldProps> = ({
  fieldId,
  value,
  onChange,
  validValues = [],
  disabled,
  placeholder,
  sx,
  error,
  helperText,
}) => {
  const theme = useTheme();

  const safeValue = useMemo(() => {
    if (value === '') return '';

    const exists = validValues.some((v) => v.id === value);

    return exists ? value : '';
  }, [value, validValues]);

  return (
    <div>
      <Select
        id={fieldId}
        value={safeValue}
        onChange={(e) => {
          const found = validValues.find((v) => v.id === e.target.value) ?? ({} as ValidValue);
          onChange(found);
        }}
        disabled={disabled}
        sx={{
          minWidth: 200,
          maxWidth: 250,
          width: '100%',
          '& .MuiSvgIcon-root': {
            color: theme.palette.text.secondary,
          },
          ...sx,
        }}
        displayEmpty
        error={error}
      >
        <MenuItem value="">
          <em style={{ color: theme.palette.text.primary, fontStyle: 'normal' }}>
            {placeholder || 'Seleccione...'}
          </em>
        </MenuItem>
        {validValues.map((v) => (
          <MenuItem key={v.id} value={v.id}>
            {v.id && v.name ? `[${v.id}] ${v.name}` : v.name || v.id}
          </MenuItem>
        ))}
      </Select>
      {helperText && (
        <FormHelperText error={error} sx={{ marginLeft: '14px', marginRight: '14px' }}>
          {helperText}
        </FormHelperText>
      )}
    </div>
  );
};

export default SelectField;
