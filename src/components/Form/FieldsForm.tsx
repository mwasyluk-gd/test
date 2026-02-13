import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Stack,
  Box,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  useTheme,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { fetchCatalog } from '../../apis/api-helper';
import { SectionPanel } from './SectionPanel';
import { useCatalogs } from '../../hooks/useCatalogs';
import { processDynamicCatalogUrl } from '../../helpers/catalog-utils';
import { FieldOutput, ResetValuesByControlType } from '../../apis/responses/operation-response';

export type FieldError = { error: boolean; helperText: string };
export type ValidValue = { id: string; name: string };
export type RegularExpression = { expression: string; message: string };

export type FieldsFormProps = {
  fields: FieldOutput[];
  initialData: Record<string, string | number | boolean | ValidValue | null> | null;
  onSubmit: (
    formData: Record<string, string | number | boolean | ValidValue | null>,
    actionUrl?: string,
  ) => void;
  submitButtonText?: string;
  disabled?: boolean;
  loading?: boolean;
  ActionButtons?: React.ComponentType<{
    formData: Record<string, string | number | boolean | ValidValue | null> | null;
    disabled: boolean;
    submitted: boolean;
    onValidate?: () => boolean;
  }>;
};

export function FieldsForm({
  fields,
  initialData,
  onSubmit,
  submitButtonText = 'Submit',
  disabled = false,
  loading = false,
  ActionButtons,
}: Readonly<FieldsFormProps>) {
  const processedFields = useMemo(() => {
    return fields.map((field) => {
      const newField = { ...field };

      if (!newField.sectionName || !newField.sectionName.trim()) {
        if (newField.parentPropertyName === 'Pep') {
          newField.sectionName = 'Politically Exposed Person';
        } else {
          newField.sectionName = (newField.parentPropertyName || '')
            .replace(/([A-Z])/g, ' $1')
            .trim();
        }
      }

      if (!newField.fieldName || !newField.fieldName.trim()) {
        newField.fieldName = (newField.propertyName || '').replace(/([A-Z])/g, ' $1').trim();
      }

      return newField;
    });
  }, [fields]);

  const [formData, setFormData] = useState<
    Record<string, string | number | boolean | ValidValue | null>
  >({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, FieldError>>({});
  const isInitializedRef = useRef(false);
  const prevInitialDataRef = useRef(initialData);
  const formDataRef = useRef(formData);
  formDataRef.current = formData;
  const noOp = useCallback(() => {}, []);
  const theme = useTheme();
  type Handler = (v: string | number | boolean | ValidValue | null) => void;
  const handlersRef = useRef<Record<string, Handler>>({});

  const loadCatalog = useCallback(
    async (catalogUrl: string, signal?: AbortSignal): Promise<ValidValue[]> => {
      return await fetchCatalog(catalogUrl, signal);
    },
    [],
  );

  const { catalogs, updateCatalogs } = useCatalogs(
    processedFields,
    processDynamicCatalogUrl,
    loadCatalog,
  );

  useEffect(() => {
    if (prevInitialDataRef.current !== initialData) {
      isInitializedRef.current = false;
      prevInitialDataRef.current = initialData;
    }
  }, [initialData]);

  const validateField = useCallback(
    (field: FieldOutput, value: string | number | boolean | ValidValue | null): FieldError => {
      if (
        field.regularExpressions &&
        field.regularExpressions.length > 0 &&
        (typeof value === 'string' || typeof value === 'number')
      ) {
        if (field.controlType === 'DatePicker' && field.regularExpressions[0].expression === '.+') {
          const regex = new RegExp(field.regularExpressions[0].expression, 'u');
          if (!regex.test(String(value)))
            return { error: true, helperText: field.regularExpressions[0].message };

          return { error: false, helperText: '' };
        }

        for (const reg of field.regularExpressions) {
          try {
            const regex = new RegExp(reg.expression, 'u');
            if (!regex.test(String(value))) return { error: true, helperText: reg.message };
          } catch {
            console.warn(
              `Invalid regex: ${reg.expression} for field: ${field.parentPropertyName}.${field.propertyName}`,
            );
          }
        }

        return { error: false, helperText: '' };
      } else if (
        field.regularExpressions &&
        field.regularExpressions.length > 0 &&
        typeof value === 'object' &&
        field.controlType === 'DropDown'
      ) {
        if (field.regularExpressions[0].expression === '.+') {
          return value?.name && value?.name.length > 0
            ? { error: false, helperText: '' }
            : { error: true, helperText: field.regularExpressions[0].message };
        }
      }

      return { error: false, helperText: '' };
    },
    [],
  );

  useEffect(() => {
    if (
      processedFields.length > 0 &&
      initialData &&
      Object.keys(initialData).length > 0 &&
      !isInitializedRef.current
    ) {
      const fixedInitialData = { ...initialData };
      processedFields.forEach((field) => {
        const fieldKey = `${field.parentPropertyName}.${field.propertyName}`;
        if (field.controlType === 'CheckBox') {
          if (fixedInitialData[fieldKey] === undefined || fixedInitialData[fieldKey] === null) {
            fixedInitialData[fieldKey] = false;
          }
        }
      });
      setFormData(fixedInitialData);
      isInitializedRef.current = true;
    }
  }, [processedFields, initialData]);

  useEffect(() => {
    if (isInitializedRef.current && Object.keys(formData).length > 0) {
      updateCatalogs(formData);
    }
  }, [formData, updateCatalogs]);

  const handleInputChange = useCallback(
    (propertyName: string, value: string | number | boolean | ValidValue | null) => {
      setFormData((prev) => {
        const updated = { ...prev, [propertyName]: value };

        const field = processedFields.find(
          (f) =>
            f.propertyName === propertyName.split('.')[1] &&
            f.parentPropertyName === propertyName.split('.')[0],
        );

        if (field?.triggersUpdate && field.triggersUpdate.length > 0) {
          field.triggersUpdate.forEach((triggerKey) => {
            updated[triggerKey] = ResetValuesByControlType[field.controlType] ?? '';
            setFieldErrors((prevErrors) => ({
              ...prevErrors,
              [triggerKey]: { error: false, helperText: '' },
            }));
          });
        }

        return updated;
      });

      const field = processedFields.find(
        (f) =>
          f.propertyName === propertyName.split('.')[1] &&
          f.parentPropertyName === propertyName.split('.')[0],
      );
      if (field)
        setFieldErrors((prev) => ({ ...prev, [propertyName]: validateField(field, value) }));
    },
    [processedFields, validateField],
  );

  const validateAllFields = useCallback((): boolean => {
    const newErrors: Record<string, FieldError> = {};

    let hasError = false;
    processedFields.forEach((field) => {
      const fieldKey = `${field.parentPropertyName}.${field.propertyName}`;
      const value = formData[fieldKey];
      const errorObj = validateField(field, value);
      newErrors[fieldKey] = errorObj;
      if (errorObj.error) hasError = true;
    });

    setFieldErrors(newErrors);
    return !hasError;
  }, [processedFields, formData, validateField]);

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!validateAllFields()) return;
      onSubmit(formDataRef.current);
    },
    [onSubmit, validateAllFields],
  );

  const groupedFields: Record<string, FieldOutput[]> = useMemo(() => {
    return processedFields.reduce(
      (acc, field) => {
        const section =
          field.sectionName && field.sectionName.trim() ? field.sectionName : 'SECCION NO DEFINIDA';
        if (!acc[section]) {
          acc[section] = [];
        }
        acc[section].push(field);
        return acc;
      },
      {} as Record<string, FieldOutput[]>,
    );
  }, [processedFields]);

  const prevValidValuesRef = useRef<Record<string, ValidValue[]>>({});
  const stableFieldValidValues = useMemo(() => {
    const next: Record<string, ValidValue[]> = {};
    const EMPTY: ValidValue[] = [];
    for (const f of processedFields) {
      const key = `${f.parentPropertyName}.${f.propertyName}`;
      if (f.validValues && f.validValues.length) {
        const prev = prevValidValuesRef.current[key];
        if (prev && prev.length === f.validValues.length) {
          let equal = true;
          for (let i = 0; i < prev.length; i++) {
            if (prev[i].id !== f.validValues[i].id) {
              equal = false;
              break;
            }
          }
          next[key] = equal ? prev : f.validValues;
        } else {
          next[key] = f.validValues;
        }
      } else {
        next[key] = EMPTY;
      }
    }
    prevValidValuesRef.current = next;
    return next;
  }, [processedFields]);

  useMemo(() => {
    for (const f of processedFields) {
      const key = `${f.parentPropertyName}.${f.propertyName}`;
      if (!handlersRef.current[key]) {
        handlersRef.current[key] = (v: string | number | boolean | ValidValue | null) =>
          handleInputChange(key, v);
      }
    }
    Object.keys(handlersRef.current).forEach((k) => {
      if (!processedFields.find((f) => `${f.parentPropertyName}.${f.propertyName}` === k)) {
        delete handlersRef.current[k];
      }
    });
    return undefined;
  }, [processedFields, handleInputChange]);

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        {Object.entries(groupedFields).map(([section, sectionFields], sectionIdx) => (
          <Accordion
            key={sectionIdx}
            defaultExpanded={sectionIdx === 0}
            sx={{
              '&:before': { display: 'none' },
              elevation: 1,
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon sx={{ color: theme.palette.text.primary }} />}
              aria-controls={`panel${sectionIdx}-content`}
              id={`panel${sectionIdx}-header`}
            >
              <Typography fontWeight={'bold'} variant="h6">
                {section}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <SectionPanel
                section={section}
                sectionFields={sectionFields}
                formData={formData}
                onInputChangeMap={handlersRef.current}
                noOp={noOp}
                disabled={disabled}
                catalogs={catalogs}
                stableFieldValidValues={stableFieldValidValues}
                fieldErrors={fieldErrors}
              />
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        {ActionButtons ? (
          <ActionButtons
            formData={formData}
            disabled={disabled}
            submitted={loading}
            onValidate={validateAllFields}
          />
        ) : (
          <Button type="submit" variant="contained" disabled={disabled}>
            {submitButtonText}
          </Button>
        )}
      </Box>
    </form>
  );
}
