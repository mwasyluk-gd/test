import { useState, useCallback, useEffect, useRef } from 'react';
import { ValidValue } from '../components/Form/FieldsForm';
import { FieldOutput } from '../apis/responses/operation-response';

export const useFormData = (fields: FieldOutput[], storageKey?: string) => {
  const generateParsedData = (fields: FieldOutput[]) => {
    return fields.reduce(
      (acc, field) => {
        const fieldKey = `${field.parentPropertyName}.${field.propertyName}`;
        if (field.controlType === 'CheckBox') {
          let val: boolean;
          if (typeof field.value === 'string') {
            val = field.value.toLowerCase() === 'true';
          } else {
            val = !!field.value;
          }
          acc[fieldKey] = val;
        } else if (
          (field.validValues && field.validValues.length > 0) ||
          field.controlType === 'DropDown'
        ) {
          acc[fieldKey] = Array.isArray(field.value) ? field.value[0] : ({} as ValidValue);
        } else {
          let val: string;
          if (field.dataType === 'Decimal') {
            val = field.value !== null ? String(field.value) : '';
          } else {
            val = (field.value as string) ?? '';
          }
          acc[fieldKey] = val;
        }
        return acc;
      },
      {} as Record<string, string | number | boolean | ValidValue | null>,
    );
  };

  type StoredForm = {
    editable?: Record<string, string | number | boolean | ValidValue | null>;
  };

  const getInitialData = useCallback(
    (flds: FieldOutput[]) => {
      const base = generateParsedData(flds);

      if (!storageKey) return base;

      const storedRaw = localStorage.getItem(storageKey);
      if (!storedRaw) return base;

      try {
        const parsed = JSON.parse(storedRaw) as StoredForm;
        if (parsed.editable) {
          const fieldMap = new Map(
            flds.map((f) => [`${f.parentPropertyName}.${f.propertyName}`, f]),
          );

          Object.entries(parsed.editable).forEach(([key, value]) => {
            const field = fieldMap.get(key);
            if (field && !field.readOnly) {
              base[key] = value;
            }
          });
        }
      } catch {
        console.log('Error parsing stored data');
      }

      return base;
    },
    [storageKey],
  );

  const [initialData, setInitialData] = useState<Record<
    string,
    string | number | boolean | ValidValue | null
  > | null>(null);

  useEffect(() => {
    if (!fields.length) return;
    const parsedData = getInitialData(fields);
    setInitialData(parsedData);
  }, [fields, getInitialData]);

  const resetFields = useCallback(() => {
    const defaultData = generateParsedData(fields);
    setInitialData(defaultData);
    return defaultData;
  }, [fields]);

  // Save only the non-readonly (editable) fields from the given formData into storage
  const saveEditableTimerRef = useRef<number | null>(null);
  type SaveOptions = { immediate?: boolean };

  const saveEditableToStorage = useCallback(
    (
      formData: Record<string, string | number | boolean | ValidValue | null>,
      options?: SaveOptions,
    ) => {
      if (!storageKey) return;

      const doWrite = () => {
        try {
          const existingRaw = localStorage.getItem(storageKey);
          const existing = existingRaw ? JSON.parse(existingRaw) : {};
          const editable: Record<string, string | number | boolean | ValidValue | null> =
            existing?.editable ? { ...existing.editable } : {};
          for (const f of fields) {
            const key = `${f.parentPropertyName}.${f.propertyName}`;
            if (!f.readOnly) {
              if (formData && key in formData) {
                editable[key] = formData[key];
              } else {
                delete editable[key];
              }
            }
          }
          const next = { ...(existing || {}), editable };
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          console.log('Error saving editable to storage');
        }
      };

      // If immediate is requested, flush any pending timer and write now
      if (options?.immediate) {
        if (saveEditableTimerRef.current) {
          window.clearTimeout(saveEditableTimerRef.current);
          saveEditableTimerRef.current = null;
        }
        doWrite();
        return;
      }

      // debounce writes to localStorage (500ms)
      if (saveEditableTimerRef.current) {
        window.clearTimeout(saveEditableTimerRef.current);
      }
      saveEditableTimerRef.current = window.setTimeout(() => {
        doWrite();
        saveEditableTimerRef.current = null;
      }, 500);
    },
    [storageKey, fields],
  );

  return {
    initialData,
    resetFields,
    saveEditableToStorage,
  };
};

export default useFormData;
