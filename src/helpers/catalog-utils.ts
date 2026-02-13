import type { ValidValue } from '../components/Form/FieldsForm';

export function processDynamicCatalogUrl(
  catalog: string,
  formData: Record<string, string | number | boolean | ValidValue | null>,
): string {
  // Allow property names with dots, e.g. {Beneficiary.CountryOfBirths}
  return catalog.replace(/\{([\w.]+)\}/g, (_match, propertyName) => {
    const raw = formData[propertyName];
    if (raw == null) return '';

    const val =
      typeof raw === 'object' && raw !== null && 'id' in raw ? (raw as ValidValue).id : raw;
    return encodeURIComponent(String(val));
  });
}
