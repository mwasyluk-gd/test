import QuestionMarkIcon from '@mui/icons-material/QuestionMark';
import RuleIcon from '@mui/icons-material/Rule';
import LockIcon from '@mui/icons-material/Lock';
import { Avatar, FormHelperText, Stack, Tooltip, Typography, useTheme } from '@mui/material';
import React, { useMemo } from 'react';
import CatalogTags from './CatalogTags';
import CheckBoxField from './CheckboxField';
import type { ValidValue } from './FieldsForm';
import GeneralField from './GeneralField';
import SelectField from './SelectField';
import { FieldOutput } from '../../apis/responses/operation-response';

// import { useRenderCount } from '../../hooks/useRenderCount';

interface FieldRendererProps {
  field: FieldOutput;
  value: string | number | ValidValue | boolean | null | undefined;
  validValues: ValidValue[];
  disabled: boolean;
  onChange: (val: string | number | ValidValue | boolean | null) => void;
  requestPreview?: string;
  error?: boolean;
  helperText?: string;
}

const FieldRendererComponent: React.FC<FieldRendererProps> = ({
  field,
  value,
  validValues,
  disabled,
  onChange,
  requestPreview,
  error,
  helperText,
}) => {
  // Debug only
  // useRenderCount(`Field:${field.parentPropertyName}.${field.propertyName}`);

  const showValidValues = useMemo(
    () => validValues.length > 0 || field.controlType === 'DropDown',
    [validValues, field.controlType],
  );
  const disabledField = useMemo(() => field.readOnly || disabled, [field.readOnly, disabled]);

  const safeOnChange = useMemo(() => onChange, [onChange]);
  const theme = useTheme();

  return (
    <Stack direction="row" alignItems="center" gap={2}>
      <Typography
        fontWeight={600}
        variant="body2"
        sx={{
          minWidth: 250,
          fontSize: 13,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          display: 'block',
          textAlign: 'left',
        }}
      >
        {field.fieldName}
      </Typography>
      {field.controlType === 'CheckBox' ? (
        <>
          <CheckBoxField
            value={Boolean(value)}
            onChange={!disabledField ? safeOnChange : () => {}}
            disabled={disabledField}
          />
          {helperText && (
            <FormHelperText error={error} sx={{ marginLeft: 0 }}>
              {helperText}
            </FormHelperText>
          )}
        </>
      ) : showValidValues ? (
        <SelectField
          value={value && typeof value === 'object' ? (value as ValidValue).id : ''}
          fieldId={field.parentPropertyName + '.' + field.propertyName}
          onChange={!disabledField ? safeOnChange : () => {}}
          validValues={validValues}
          disabled={disabledField}
          sx={{ maxWidth: 300, fontSize: 13, height: 32 }}
          error={error}
          helperText={helperText}
        />
      ) : (
        <GeneralField
          fieldId={field.parentPropertyName + '.' + field.propertyName}
          value={typeof value === 'boolean' ? '' : ((value as string) ?? '')}
          onChange={!disabledField ? safeOnChange : () => {}}
          disabled={disabledField}
          sx={{ maxWidth: 300, fontSize: 13, height: 32 }}
          error={error}
          helperText={helperText}
        />
      )}
      <Stack direction="row" gap={1} alignItems="center">
        <Tooltip title={field.parentPropertyName + '.' + field.propertyName}>
          <Avatar
            sx={{
              width: 24,
              height: 24,
              bgcolor: theme.palette.info.light,
              color: theme.palette.info.main,
              fontSize: 16,
            }}
          >
            <QuestionMarkIcon fontSize="small"></QuestionMarkIcon>
          </Avatar>
        </Tooltip>
        {field.regularExpressions.length > 0 && (
          <Tooltip
            title={
              <ul style={{ margin: 0, paddingLeft: 0 }}>
                {field.regularExpressions?.map((r, i) => (
                  <li key={i} style={{ listStyle: 'none' }}>
                    <strong style={{ fontSize: '14px' }}>/{r.expression}/</strong> : {r.message}
                  </li>
                ))}
              </ul>
            }
          >
            <Avatar
              sx={{
                width: 24,
                height: 24,
                bgcolor: theme.palette.info.light,
                color: theme.palette.info.main,
                fontSize: 16,
              }}
            >
              <RuleIcon fontSize="small"></RuleIcon>
            </Avatar>
          </Tooltip>
        )}
        {field.readOnly && (
          <Tooltip title="Solo lectura">
            <LockIcon color="action" fontSize="small" />
          </Tooltip>
        )}
        <CatalogTags field={field} requestPreview={requestPreview} />
      </Stack>
    </Stack>
  );
};

export const FieldRenderer = React.memo(FieldRendererComponent, (prev, next) => {
  return (
    prev.field === next.field &&
    prev.value === next.value &&
    prev.disabled === next.disabled &&
    prev.validValues === next.validValues &&
    prev.error === next.error &&
    prev.helperText === next.helperText
  );
});
