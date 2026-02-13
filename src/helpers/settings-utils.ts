export const validateSingleEnvObject = (envObject: any, envName: string) => {
  if (typeof envObject !== 'object' || envObject === null) {
    throw new Error(`La entrada para "${envName}" no es un objeto.`);
  }
  const required = [
    'AUTH_API_URL',
    'REMITTANCE_API_URL',
    'REMITTANCE_PERSISTENCE_API_URL',
    'CLIENT_ID',
    'CLIENT_SECRET',
    'AGENCY_ID',
    'TERMINAL_ID',
    'OPERATOR_ID',
    'OPERATION_CURRENCY_ID',
  ];
  for (const key of required) {
    if (!(key in envObject)) {
      throw new Error(`Falta la clave: ${key} en ${envName}`);
    }
  }
};

export const getEnvNameFromFilename = (filename: string | null): string => {
  if (!filename || filename === 'JSON Pegado') {
    return `imported_env_${Date.now()}`;
  }
  return filename
    .replace(/\.json$/i, '')
    .replace(/\s*\(\d+\)$/, '')
    .trim();
};

export const validateAndNormalizeEnvs = (
  jsonString: string,
  filename: string | null,
): Record<string, any> => {
  const parsed = JSON.parse(jsonString);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
    throw new Error('Debe ser un objeto de ambientes');

  if ('AUTH_API_URL' in parsed && 'CLIENT_ID' in parsed) {
    const envName = getEnvNameFromFilename(filename);
    validateSingleEnvObject(parsed, envName);
    return { [envName]: parsed };
  }

  for (const envName of Object.keys(parsed)) {
    validateSingleEnvObject(parsed[envName], envName);
  }
  return parsed;
};

export const downloadJson = (content: object, filename: string) => {
  try {
    const jsonString = JSON.stringify(content, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.endsWith('.json') ? filename : `${filename}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Error al exportar: ', err);
  }
};
