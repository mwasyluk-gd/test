import { useProviders } from '../../hooks/useProviders';
import type { RemittanceProvidersOperations } from '../../apis/responses/operation-response';
import { SelectList } from './SelectList';
import { useMemo } from 'react';
import { Box, Typography, Divider } from '@mui/material';
import { INTERNATIONAL_KEYWORDS } from '../../constants/providers';
import PublicIcon from '@mui/icons-material/Public';
import PinDrop from '@mui/icons-material/PinDrop';

interface ProvidersListProps {
  onSelect: (provider: RemittanceProvidersOperations) => void;
}

const getProviderDetails = (name: string): { icon: React.ReactNode; description: string } => {
  const lowerName = (name || '').toLowerCase();

  if (INTERNATIONAL_KEYWORDS.some((key) => lowerName.includes(key))) {
    return { icon: <PublicIcon />, description: 'Proveedor de giros internacionales.' };
  }

  // Default asume proveedor local
  return { icon: <PinDrop />, description: 'Proveedor de servicios locales.' };
};

export function ProviderSelect({ onSelect }: ProvidersListProps) {
  const { data: providers = [], isLoading, error } = useProviders();

  const groupedProviders = useMemo(() => {
    const groups = {
      local: [] as RemittanceProvidersOperations[],
      international: [] as RemittanceProvidersOperations[],
    };

    for (const provider of providers) {
      const name = (provider.name || '').toLowerCase();

      if (INTERNATIONAL_KEYWORDS.some((key) => name.includes(key))) {
        groups.international.push(provider);
      } else {
        groups.local.push(provider);
      }
    }
    return groups;
  }, [providers]);

  const selectListProps = {
    onSelect: onSelect,
    getItemName: (provider: RemittanceProvidersOperations) => provider.name || 'Sin nombre',
    getItemId: (provider: RemittanceProvidersOperations) => provider.id,
    getItemIcon: (provider: RemittanceProvidersOperations) =>
      getProviderDetails(provider.name).icon,
    getItemDescription: (provider: RemittanceProvidersOperations) =>
      getProviderDetails(provider.name).description,
    emptyMessage: 'No hay proveedores de este tipo.',
    errorMessage: 'Error al cargar los proveedores',
  };

  if (isLoading || error || providers.length === 0) {
    return (
      <SelectList
        {...selectListProps}
        items={[]}
        isLoading={isLoading}
        error={error}
        emptyMessage="No hay proveedores disponibles."
        errorMessage="Error al cargar los proveedores"
      />
    );
  }

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      {groupedProviders.local.length > 0 && (
        <Box component="section" sx={{ mb: 2 }}>
          <Typography variant="h6" component="h2" sx={{ mb: 2, px: 2, fontWeight: 600 }}>
            Proveedores Locales
          </Typography>
          <SelectList {...selectListProps} items={groupedProviders.local} />
        </Box>
      )}

      {groupedProviders.international.length > 0 && (
        <Box component="section" sx={{ mb: 2 }}>
          {groupedProviders.local.length > 0 && <Divider sx={{ my: 3 }} />}

          <Typography variant="h6" component="h2" sx={{ mb: 2, px: 2, fontWeight: 600 }}>
            Proveedores Internacionales
          </Typography>
          <SelectList {...selectListProps} items={groupedProviders.international} />
        </Box>
      )}
    </Box>
  );
}
