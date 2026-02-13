import { useCallback, useRef, useState } from 'react';
import type { ValidValue } from '../components/Form/FieldsForm';
import { FieldOutput } from '../apis/responses/operation-response';

export function useCatalogs(
  fields: FieldOutput[],
  processDynamicCatalogUrl: (
    catalog: string,
    formData: Record<string, string | number | boolean | ValidValue | null>,
  ) => string,
  loadCatalog: (url: string, signal?: AbortSignal) => Promise<ValidValue[]>,
) {
  const [catalogs, setCatalogs] = useState<Record<string, ValidValue[]>>({});

  // Track the last loaded URL for each field to avoid redundant fetches
  const loadedUrlsRef = useRef<Record<string, string>>({});

  // Track abort controllers per fieldKey
  const controllersRef = useRef<Record<string, AbortController>>({});

  // Use ref to access current catalogs without adding it as dependency
  const catalogsRef = useRef(catalogs);
  catalogsRef.current = catalogs;

  const updateCatalogs = useCallback(
    async (currentFormData: Record<string, string | number | boolean | ValidValue | null>) => {
      const entries = await Promise.all(
        fields.map(async (field) => {
          const fieldKey = `${field.parentPropertyName}.${field.propertyName}`;

          // Handle sourceUrl (dynamic catalogs)
          if (field.sourceUrl) {
            // Check dependencies
            if (field.dependsOn && field.dependsOn.length > 0) {
              const missing = field.dependsOn.some((d) => {
                return (
                  currentFormData[d] === undefined ||
                  currentFormData[d] === null ||
                  currentFormData[d] === ''
                );
              });
              if (missing) {
                // Dependencies not met, clear this catalog
                loadedUrlsRef.current[fieldKey] = '';
                return [fieldKey, []] as const;
              }
            }

            // Process URL with current form data
            let processedUrl = field.sourceUrl;
            if (field.sourceUrl.includes('{')) {
              processedUrl = processDynamicCatalogUrl(field.sourceUrl, currentFormData);
            }

            // Check if we already loaded this exact URL
            const lastLoadedUrl = loadedUrlsRef.current[fieldKey];
            const currentCatalogs = catalogsRef.current;
            if (lastLoadedUrl === processedUrl && currentCatalogs[fieldKey]?.length > 0) {
              // Already loaded this URL, reuse existing data
              return [fieldKey, currentCatalogs[fieldKey]] as const;
            }

            // Cancel previous request for this field if it exists
            if (controllersRef.current[fieldKey]) {
              try {
                controllersRef.current[fieldKey].abort();
              } catch {
                /* ignore */
              }
            }

            // Create new controller and fetch
            const controller = new AbortController();
            controllersRef.current[fieldKey] = controller;

            try {
              const catalogData = await loadCatalog(processedUrl, controller.signal);
              loadedUrlsRef.current[fieldKey] = processedUrl;
              delete controllersRef.current[fieldKey];
              return [fieldKey, catalogData] as const;
            } catch (error) {
              // If aborted, return existing data or empty
              if (controller.signal.aborted) {
                return [fieldKey, currentCatalogs[fieldKey] ?? []] as const;
              }
              console.error(`Error loading catalog for ${fieldKey}:`, error);
              return [fieldKey, []] as const;
            }
          }

          // Handle static validValues
          if (field.validValues && field.validValues.length > 0) {
            // Check if we already have these values
            const currentCatalogs = catalogsRef.current;
            if (currentCatalogs[fieldKey]?.length === field.validValues.length) {
              const existing = currentCatalogs[fieldKey];
              const allMatch = field.validValues.every((v, i) => existing[i]?.id === v.id);
              if (allMatch) {
                return [fieldKey, existing] as const;
              }
            }
            return [fieldKey, field.validValues] as const;
          }

          return [fieldKey, []] as const;
        }),
      );

      const newMap = Object.fromEntries(entries) as Record<string, ValidValue[]>;

      setCatalogs((prev) => {
        let changed = false;
        const next: Record<string, ValidValue[]> = { ...prev };

        for (const k of Object.keys(newMap)) {
          const prevArr = prev[k] ?? [];
          const nextArr = newMap[k] ?? [];

          if (prevArr === nextArr) continue;

          if (prevArr.length !== nextArr.length) {
            next[k] = nextArr;
            changed = true;
            continue;
          }

          let equal = true;
          for (let i = 0; i < prevArr.length; i++) {
            if (prevArr[i]?.id !== nextArr[i]?.id) {
              equal = false;
              break;
            }
          }

          if (!equal) {
            next[k] = nextArr;
            changed = true;
          }
        }

        return changed ? next : prev;
      });
    },
    [fields, processDynamicCatalogUrl, loadCatalog],
  );

  return { catalogs, updateCatalogs, setCatalogs };
}
