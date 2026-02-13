import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import {
  Box,
  Divider,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  Snackbar,
  Alert,
} from '@mui/material';
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import type {
  RemittanceOperationReponse,
  RemittanceOperations,
  RemittanceProvidersOperations,
  TransactionBlock,
} from '../../apis/responses/operation-response';
import { OperationForm } from '../Form/OperationForm';
import { OperationDetails } from '../OperationDetails';
import { useCreateOperation } from '../../hooks/useCreateOperation';
import { useSavedOperations } from '../../hooks/useSavedOperation';

interface ServiceProps {
  provider: RemittanceProvidersOperations | null;
  operation: RemittanceOperations | null;
  onBackToProviders?: () => void;
}

export function ProviderOperation({ provider, operation, onBackToProviders }: ServiceProps) {
  const { mutate, data: newOperation, isPending: loading, error } = useCreateOperation();
  const [tabIndex, setTabIndex] = useState(0);
  const [operationResponse, setOperationResponse] = useState<RemittanceOperationReponse | null>(
    null,
  );
  const [openToast, setOpenToast] = useState(false);
  const { saveOperation, removeOperation, isSaved } = useSavedOperations();

  useEffect(() => {
    if (provider?.id && operation?.id && !newOperation && !operationResponse) {
      mutate({ providerId: provider.id, serviceId: operation.id });
    }
  }, [provider?.id, operation?.id, newOperation, operationResponse, mutate]);

  const handleCloseToast = (_event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpenToast(false);
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabIndex(newValue);
  };

  const handleOperationFormResponse = useCallback((response: RemittanceOperationReponse) => {
    setOperationResponse(response);
    setTabIndex(0);
  }, []);

  const currentOperation = useMemo(
    () => operationResponse ?? newOperation,
    [newOperation, operationResponse],
  );

  const opFormProps = useMemo(
    () =>
      currentOperation?.success
        ? {
            name: operation?.name ?? '',
            transaction:
              currentOperation.result && 'transaction' in currentOperation.result
                ? currentOperation.result.transaction
                : ({} as TransactionBlock),
            providerId: provider?.id ?? '',
            operationId: operation?.id ?? '',
            fields: (currentOperation.result && 'form' in currentOperation.result
              ? currentOperation.result.form.fieldOutputs
              : []
            ).map((field) => ({
              ...field,
              validValues: Array.isArray(field.validValues) ? field.validValues : [],
            })),
            actions:
              currentOperation.result && 'form' in currentOperation.result
                ? currentOperation.result.form.actions
                : [],
            onResponse: handleOperationFormResponse,
            onBackToProviders,
          }
        : {
            name: '',
            transaction: {} as TransactionBlock,
            providerId: '',
            operationId: '',
            fields: [],
            actions: [],
            onResponse: handleOperationFormResponse,
            onBackToProviders,
          },
    [
      currentOperation,
      operation?.name,
      provider?.id,
      operation?.id,
      handleOperationFormResponse,
      onBackToProviders,
    ],
  );

  const transactionBlock =
    currentOperation?.result && 'transaction' in currentOperation.result
      ? currentOperation.result.transaction
      : undefined;

  const transactionId = transactionBlock?.transactionId;
  const isCurrentSaved = transactionId ? isSaved(transactionId) : false;

  const handleToggleSave = () => {
    if (!transactionId) return;

    if (isCurrentSaved) {
      removeOperation(transactionId);
    } else {
      saveOperation(transactionId);
    }
  };

  const tabs = [
    <Tab
      key="op"
      label={`[${transactionBlock?.actualStepCount ?? 0}] ${
        transactionBlock?.actualStepCount === 1
          ? 'Nueva operación'
          : transactionBlock?.actualStepCount === transactionBlock?.totalStepsCount
            ? 'Operación finalizada'
            : 'Operación iniciada'
      }`}
    />,
  ];

  if (currentOperation?.success && 'transaction' in currentOperation.result) {
    tabs.push(<Tab key="tracking" label="Tracking" />);
  }

  return (
    <Stack gap={2}>
      <Divider />
      <Box display={'flex'} justifyContent={'space-between'}>
        <Tabs value={tabIndex} onChange={handleTabChange} aria-label="service tabs">
          {tabs}
        </Tabs>
        {currentOperation?.success && (
          <Box display="flex" alignItems="center" justifyContent="space-between">
            {transactionId && (
              <Tooltip title={isCurrentSaved ? 'Quitar de guardados' : 'Guardar Operación'}>
                <IconButton
                  onClick={handleToggleSave}
                  color={isCurrentSaved ? 'primary' : 'default'}
                >
                  {isCurrentSaved ? <StarIcon /> : <StarBorderIcon />}
                </IconButton>
              </Tooltip>
            )}
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'left' }}>
                <Typography variant="body2">
                  ID de operación:{' '}
                  {transactionId ?? <span style={{ color: '#888' }}>Aún no inicializada</span>}
                </Typography>
                {transactionId && (
                  <Tooltip title="Copiar ID de operación">
                    <IconButton
                      size="small"
                      sx={{ ml: 1 }}
                      onClick={() => {
                        if (transactionId) {
                          navigator.clipboard.writeText(transactionId);
                          setOpenToast(true);
                        }
                      }}
                    >
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Box>
          </Box>
        )}
      </Box>
      <Box hidden={tabIndex !== 0} sx={{ width: '100%' }}>
        <OperationForm {...opFormProps} loading={loading} error={error} />
      </Box>
      <Box hidden={tabIndex !== 1} sx={{ width: '100%' }}>
        {transactionId && <OperationDetails operationId={transactionId} />}
      </Box>

      <Snackbar
        open={openToast}
        autoHideDuration={3000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseToast} severity="success" sx={{ width: '100%' }}>
          ID copiado al portapapeles!
        </Alert>
      </Snackbar>
    </Stack>
  );
}
