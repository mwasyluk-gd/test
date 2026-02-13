import { Input, FormHelperText } from '@mui/material';
import React from 'react';

interface GeneralInputFieldProps {
  fieldId: string;
  value: string | number;
  onChange: (value: string | number) => void;
  disabled?: boolean;
  placeholder?: string;
  sx?: object;
  error?: boolean;
  helperText?: string;
}

const GeneralField: React.FC<GeneralInputFieldProps> = ({
  fieldId,
  value,
  onChange,
  disabled,
  placeholder,
  sx,
  error,
  helperText,
}) => (
  <div>
    <Input
      id={fieldId}
      placeholder={placeholder}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      sx={{ maxWidth: 250, width: '100%', borderColor: 'divider', ...sx }}
      error={error}
    />
    {helperText && (
      <FormHelperText error={error} sx={{ marginLeft: 0 }}>
        {helperText}
      </FormHelperText>
    )}
  </div>
);

export default GeneralField;
