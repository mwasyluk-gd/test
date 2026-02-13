import React from 'react';
import { Paper, Stack, useTheme } from '@mui/material';
import { FieldRenderer } from './FieldRenderer';
import type { ValidValue } from './FieldsForm';
import { processDynamicCatalogUrl } from '../../helpers/catalog-utils';
import { FieldOutput } from '../../apis/responses/operation-response';
// import { useRenderCount } from '../../hooks/useRenderCount';

const EMPTY_VALUES: ReadonlyArray<ValidValue> = [];

interface SectionPanelProps {
  section: string;
  sectionFields: FieldOutput[];
  formData: Record<string, string | number | boolean | ValidValue | null>;
  onInputChangeMap: Record<string, (v: string | number | boolean | ValidValue | null) => void>;
  noOp: () => void;
  disabled: boolean;
  catalogs: Record<string, ValidValue[]>;
  stableFieldValidValues?: Record<string, ValidValue[]>;
  fieldErrors?: Record<string, { error: boolean; helperText: string }>;
}

export const SectionPanel: React.FC<SectionPanelProps> = React.memo(
  ({
    // section,
    sectionFields,
    formData,
    onInputChangeMap,
    noOp,
    disabled,
    catalogs,
    stableFieldValidValues,
    fieldErrors,
  }) => {
    // Debug only
    // useRenderCount(`Section:${section}`);
    const theme = useTheme();
    return (
      <Paper
        elevation={3}
        sx={{ boxShadow: 'none', border: `1px solid ${theme.palette.divider}`, p: 2 }}
      >
        {/* <Typography variant="h6" fontWeight={700} mb={2} color="primary" sx={{ textAlign: 'left' }}>
          {section}
        </Typography> */}
        <Stack gap={3}>
          {sectionFields.map((field, index) => {
            const fieldKey = `${field.parentPropertyName}.${field.propertyName}`;
            const handler = onInputChangeMap?.[fieldKey] ?? noOp;

            // Determine valid values (catalogs take precedence)
            let validValues: ValidValue[] = EMPTY_VALUES as ValidValue[];
            if (catalogs && catalogs[fieldKey]) {
              validValues = catalogs[fieldKey];
            } else if (stableFieldValidValues && stableFieldValidValues[fieldKey]) {
              validValues = stableFieldValidValues[fieldKey];
            } else if (field.validValues && field.validValues.length) {
              validValues = field.validValues;
            }

            // Compute request preview from sourceUrl
            const source = field.sourceUrl ?? null;
            let requestPreview: string | undefined;
            if (source && source.includes('{')) {
              requestPreview = processDynamicCatalogUrl(source, formData);
            } else {
              requestPreview = undefined;
            }

            return (
              <FieldRenderer
                key={`${fieldKey}-${index}`}
                field={field}
                value={formData[fieldKey]}
                validValues={validValues}
                disabled={disabled}
                onChange={handler}
                requestPreview={requestPreview}
                error={fieldErrors?.[fieldKey]?.error || false}
                helperText={fieldErrors?.[fieldKey]?.helperText || ''}
              />
            );
          })}
        </Stack>
      </Paper>
    );
  },
  // custom comparator: re-render only if sectionFields reference changed or catalogs or errors for this section changed
  (prev, next) => {
    // If sectionFields identity changed or disabled changed, re-render
    if (prev.sectionFields !== next.sectionFields) return false;
    if (prev.disabled !== next.disabled) return false;

    // Compare catalogs for the fields in this section shallowly (by key reference)
    for (const f of prev.sectionFields) {
      const key = `${f.parentPropertyName}.${f.propertyName}`;
      if (prev.catalogs?.[key] !== next.catalogs?.[key]) return false;
    }

    // Compare fieldErrors for the fields in this section (error flag and helperText)
    for (const f of prev.sectionFields) {
      const key = `${f.parentPropertyName}.${f.propertyName}`;
      const prevErr = prev.fieldErrors?.[key];
      const nextErr = next.fieldErrors?.[key];
      if ((prevErr?.error ?? false) !== (nextErr?.error ?? false)) return false;
      if ((prevErr?.helperText ?? '') !== (nextErr?.helperText ?? '')) return false;
    }

    // Compare formData values for fields in this section. If none changed, no need to re-render.
    for (const f of prev.sectionFields) {
      const key = `${f.parentPropertyName}.${f.propertyName}`;
      if (prev.formData?.[key] !== next.formData?.[key]) return false;
    }

    return true;
  },
);
