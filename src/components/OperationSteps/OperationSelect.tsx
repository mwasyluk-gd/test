import type { RemittanceOperations } from '../../apis/responses/operation-response';
import { SelectList } from './SelectList';
import { useMemo } from 'react';
import { Box, Typography, Divider } from '@mui/material';
import { AJUSTE_KEYWORDS, RECUPERO_KEYWORDS } from '../../constants/operations';
import SendIcon from '@mui/icons-material/Send';
import PaymentIcon from '@mui/icons-material/Payment';
import CancelIcon from '@mui/icons-material/Cancel';
import UndoIcon from '@mui/icons-material/Undo';
import HistoryIcon from '@mui/icons-material/History';
import RestoreIcon from '@mui/icons-material/Restore';
import ArticleIcon from '@mui/icons-material/Article';

interface OperationsListProps {
  operations: RemittanceOperations[];
  onSelect: (operation: RemittanceOperations) => void;
}

const getOperationDetails = (name: string): { icon: React.ReactNode; description: string } => {
  const lowerName = (name || '').toLowerCase();

  if (lowerName.includes('envio')) {
    return { icon: <SendIcon />, description: 'Realiza un envío de dinero.' };
  }
  if (lowerName.includes('pago')) {
    return { icon: <PaymentIcon />, description: 'Efectúa el pago de un servicio.' };
  }
  if (lowerName.includes('anulación')) {
    return { icon: <CancelIcon />, description: 'Cancela una operación existente.' };
  }
  if (lowerName.includes('reembolso')) {
    return { icon: <UndoIcon />, description: 'Procesa un reembolso al cliente.' };
  }
  if (lowerName.includes('reversa')) {
    return { icon: <HistoryIcon />, description: 'Revierte una transacción previa.' };
  }
  if (lowerName.includes('recupero')) {
    return { icon: <RestoreIcon />, description: 'Inicia un proceso de recupero.' };
  }

  // Default
  return { icon: <ArticleIcon />, description: 'Operación estándar.' };
};

export function OperationSelect({ operations, onSelect }: OperationsListProps) {
  const groupedOperations = useMemo(() => {
    const groups = {
      envioPago: [] as RemittanceOperations[],
      ajustes: [] as RemittanceOperations[],
      recupero: [] as RemittanceOperations[],
    };

    for (const op of operations) {
      const name = (op.name || '').toLowerCase();

      if (AJUSTE_KEYWORDS.some((key) => name.includes(key))) {
        groups.ajustes.push(op);
      } else if (RECUPERO_KEYWORDS.some((key) => name.includes(key))) {
        groups.recupero.push(op);
      } else {
        groups.envioPago.push(op);
      }
    }
    return groups;
  }, [operations]);

  const selectListProps = {
    onSelect: onSelect,
    getItemName: (service: RemittanceOperations) => service.name || 'Sin nombre',
    getItemId: (service: RemittanceOperations) => service.id,
    getItemIcon: (service: RemittanceOperations) => getOperationDetails(service.name).icon,
    getItemDescription: (service: RemittanceOperations) =>
      getOperationDetails(service.name).description,
    emptyMessage: 'No hay operaciones de este tipo.',
    errorMessage: 'Error al cargar las operaciones',
  };

  if (operations.length === 0) {
    return (
      <Typography color="text.secondary" align="center">
        No hay operaciones disponibles.
      </Typography>
    );
  }

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      {groupedOperations.envioPago.length > 0 && (
        <Box component="section" sx={{ mb: 2 }}>
          <Typography variant="h6" component="h2" sx={{ mb: 2, px: 2, fontWeight: 600 }}>
            Operaciones de Pago y Envío
          </Typography>
          <SelectList {...selectListProps} items={groupedOperations.envioPago} />
        </Box>
      )}

      {groupedOperations.ajustes.length > 0 && (
        <Box component="section" sx={{ mb: 2 }}>
          <Divider sx={{ my: 3 }} />
          <Typography variant="h6" component="h2" sx={{ mb: 2, px: 2, fontWeight: 600 }}>
            Operaciones de Ajuste
          </Typography>
          <SelectList {...selectListProps} items={groupedOperations.ajustes} />
        </Box>
      )}

      {groupedOperations.recupero.length > 0 && (
        <Box component="section" sx={{ mb: 2 }}>
          <Divider sx={{ my: 3 }} />
          <Typography variant="h6" component="h2" sx={{ mb: 2, px: 2, fontWeight: 600 }}>
            Operaciones de Recupero
          </Typography>
          <SelectList {...selectListProps} items={groupedOperations.recupero} />
        </Box>
      )}
    </Box>
  );
}
