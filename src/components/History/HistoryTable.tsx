import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stack,
  Typography,
  Chip,
  CircularProgress,
  Box,
  Drawer,
  Divider,
  Stepper,
  Step,
  StepButton,
  StepLabel,
  Button,
  Card,
  CardContent,
  Grid,
  Tooltip,
  IconButton,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import {
  Visibility,
  Close as CloseIcon,
  RestartAlt as ResetIcon,
  CheckCircle as CheckIcon,
  Search as SearchIcon,
  Info as InfoIcon,
  SwapHoriz as ApiIcon,
  MonetizationOn as MoneyIcon,
  EmojiEvents as TrophyIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { TrackingItem } from '../../apis/responses/tracking-response';
import { useTrackedOperation } from '../../hooks/useTrackedOperation';
import JsonViewer from '../JsonViewer';
import { HistoryTableProps } from '../../types/History';
import {
  getGlobalContext,
  formatDescription,
  getFriendlyType,
  getMaxSteps,
  getStepNumber,
  parseBusinessContext,
  parseLoyaltyInfo,
  getTransactionAmount,
  cleanDescription,
} from '../../helpers/history-utils';

const getActivityIcon = (friendlyType: string) => {
  if (friendlyType.includes('Proveedor')) return <ApiIcon fontSize="small" color="action" />;
  if (friendlyType.includes('Confirmación') || friendlyType.includes('Finalización'))
    return <CheckIcon fontSize="small" color="success" />;
  if (friendlyType.includes('Autorización')) return <MoneyIcon fontSize="small" color="warning" />;
  if (friendlyType.includes('Búsqueda') || friendlyType.includes('Consulta'))
    return <SearchIcon fontSize="small" color="primary" />;
  if (friendlyType.includes('Puntos'))
    return <TrophyIcon fontSize="small" style={{ color: '#d4af37' }} />;
  return <InfoIcon fontSize="small" color="disabled" />;
};

const HistoryTable: React.FC<HistoryTableProps> = ({ operationId, onSave, isSaved }) => {
  const theme = useTheme();
  const { data, isLoading, error } = useTrackedOperation(operationId, 1);
  const [selectedItem, setSelectedItem] = useState<TrackingItem | null>(null);
  const [activeStep, setActiveStep] = useState<number>(-1);
  const allItems = useMemo(() => data?.res?.items || [], [data]);
  const amountInfo = useMemo(() => getTransactionAmount(allItems), [allItems]);
  const totalSteps = useMemo(() => getMaxSteps(allItems), [allItems]);
  const globalContext = useMemo(() => getGlobalContext(allItems), [allItems]);
  const loyaltyContext = useMemo(() => parseLoyaltyInfo(allItems), [allItems]);

  const filteredItems = useMemo(() => {
    if (activeStep === -1) return allItems;
    const targetStep = activeStep + 1;
    return allItems.filter((item: any) => getStepNumber(item) === targetStep);
  }, [allItems, activeStep]);

  const handleStepClick = (stepIndex: number) => {
    setActiveStep((prev) => (prev === stepIndex ? -1 : stepIndex));
  };

  if (isLoading) {
    return (
      <Stack direction="row" justifyContent="center" alignItems="center" sx={{ height: 200 }}>
        <CircularProgress size={24} sx={{ mr: 2 }} />
        <Typography>Cargando historial...</Typography>
      </Stack>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="error">Error al cargar el historial.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ pr: 2, overflowY: 'scroll', height: '68dvh' }}>
      <Card variant="outlined" sx={{ mb: 3, backgroundColor: theme.palette.background.default }}>
        <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
          <Grid container px={2} alignItems="center" justifyContent={'space-between'}>
            {globalContext ? (
              <>
                <Grid>
                  <Stack direction="row" alignItems="center" gap={1}>
                    <Box>
                      <Typography
                        variant="overline"
                        color="text.secondary"
                        display="block"
                        lineHeight={1}
                      >
                        Tipo
                      </Typography>
                      <Typography marginTop={1} variant="body2" fontWeight="500">
                        {globalContext.operationType || '-'}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>
                <Grid>
                  <Stack direction="row" alignItems="center" gap={1}>
                    <Box>
                      <Typography
                        variant="overline"
                        color="text.secondary"
                        display="block"
                        lineHeight={1}
                      >
                        Monto
                      </Typography>
                      <Typography marginTop={1} variant="body2" fontWeight="500">
                        {amountInfo ? `${amountInfo.amount} ${globalContext.currency}` : '-'}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>
                <Grid>
                  <Stack direction="row" alignItems="center" gap={1}>
                    <Box>
                      <Typography
                        variant="overline"
                        color="text.secondary"
                        display="block"
                        lineHeight={1}
                      >
                        Agencia
                      </Typography>
                      <Typography marginTop={1} variant="body2" fontWeight="500">
                        {globalContext.agency || '-'}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>

                <Grid>
                  <Stack direction="row" alignItems="center" gap={1}>
                    <Box>
                      <Typography
                        variant="overline"
                        color="text.secondary"
                        display="block"
                        lineHeight={1}
                      >
                        Operador
                      </Typography>
                      <Typography marginTop={1} variant="body2" fontWeight="500">
                        {globalContext.operator || '-'}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>

                <Grid>
                  <Stack direction="row" alignItems="center" gap={1}>
                    <Box>
                      <Typography
                        variant="overline"
                        color="text.secondary"
                        display="block"
                        lineHeight={1}
                      >
                        Terminal
                      </Typography>
                      <Typography marginTop={1} variant="body2" fontWeight="500">
                        {globalContext.terminal || '-'}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>
              </>
            ) : (
              <Grid>
                <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                  Detalles de agencia no disponibles
                </Typography>
              </Grid>
            )}

            {loyaltyContext && (
              <Grid>
                <Card variant="outlined">
                  <Box p={1} display="flex" alignItems="center" gap={1.5}>
                    <TrophyIcon sx={{ color: '#fbc02d' }} />
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                        lineHeight={1}
                      >
                        {loyaltyContext.programName}
                      </Typography>
                      <Typography variant="subtitle2" fontWeight="bold" color="text.primary">
                        + {loyaltyContext.points} {loyaltyContext.currencyName}
                      </Typography>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            )}
            <Grid sx={{ justifyContent: 'end' }}>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                {onSave && (
                  <Tooltip title={isSaved ? 'Guardada' : 'Guardar Operación'}>
                    <IconButton onClick={onSave} color={isSaved ? 'primary' : 'default'}>
                      {isSaved ? <StarIcon /> : <StarBorderIcon />}
                    </IconButton>
                  </Tooltip>
                )}
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'left' }}>
                    <Typography variant="body2">
                      ID de operación:{' '}
                      {operationId ?? <span style={{ color: '#888' }}>Aún no inicializada</span>}
                    </Typography>
                    {operationId && (
                      <Tooltip title="Copiar ID de operación">
                        <IconButton
                          size="small"
                          sx={{ ml: 1 }}
                          onClick={() => {
                            if (operationId) {
                              navigator.clipboard.writeText(operationId);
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
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {totalSteps > 0 && (
        <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="subtitle1" fontWeight="bold">
              Flujo de Proceso
            </Typography>
            {activeStep !== -1 && (
              <Button size="small" startIcon={<ResetIcon />} onClick={() => setActiveStep(-1)}>
                Ver Todo
              </Button>
            )}
          </Box>
          <Stepper nonLinear activeStep={activeStep} alternativeLabel>
            {Array.from({ length: totalSteps }).map((_, index) => (
              <Step key={index}>
                <StepButton onClick={() => handleStepClick(index)}>
                  <StepLabel>Paso {index + 1}</StepLabel>
                </StepButton>
              </Step>
            ))}
          </Stepper>
        </Paper>
      )}

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ backgroundColor: theme.palette.action.hover }}>
              <TableCell>
                <b>Fecha</b>
              </TableCell>
              <TableCell>
                <b>Tipo de operación</b>
              </TableCell>
              <TableCell>
                <b>Estado</b>
              </TableCell>
              <TableCell>
                <b>Descripción</b>
              </TableCell>
              <TableCell>
                <b>Endpoint</b>
              </TableCell>
              <TableCell>
                <b>Paso</b>
              </TableCell>
              <TableCell align="center">
                <b>Detalle</b>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredItems.map((item: any) => {
              const businessInfo = parseBusinessContext(item.description);
              const stepNumber = getStepNumber(item);
              const friendlyType = getFriendlyType(item);
              const rawDescription = formatDescription(item.description, friendlyType);
              const displayText = cleanDescription(rawDescription);

              const endpoint = item.source || '-';

              return (
                <TableRow key={item.id} hover>
                  <TableCell sx={{ whiteSpace: 'nowrap', minWidth: 90 }}>
                    <Typography variant="body2" fontWeight="500">
                      {new Date(item.date).toLocaleTimeString([], {
                        hour12: false,
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(item.date).toLocaleDateString()}
                    </Typography>
                  </TableCell>

                  <TableCell sx={{ minWidth: 50 }}>
                    <Stack direction="row" alignItems="center" gap={1}>
                      {getActivityIcon(friendlyType)}
                      <Typography variant="body2">{friendlyType}</Typography>
                    </Stack>
                  </TableCell>

                  <TableCell sx={{ minWidth: 50 }}>
                    {businessInfo && (businessInfo.statusName || businessInfo.operationName) ? (
                      <Stack direction="column" alignItems="flex-start" gap={0.5}>
                        {businessInfo.statusName && (
                          <Chip
                            label={businessInfo.statusName}
                            size="small"
                            color={
                              ['Pagada', 'Autorizada', 'Completada'].includes(
                                businessInfo.statusName,
                              )
                                ? 'success'
                                : 'default'
                            }
                            variant="filled"
                            sx={{ height: 20, fontSize: '0.7rem', fontWeight: 'bold' }}
                          />
                        )}
                      </Stack>
                    ) : (
                      <Typography variant="caption" color="text.secondary" fontStyle="italic">
                        -
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell sx={{ maxWidth: 250 }}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      title={item.description}
                      sx={{ fontSize: '0.85rem' }}
                    >
                      {displayText}
                    </Typography>
                  </TableCell>

                  <TableCell sx={{ maxWidth: 50 }}>
                    <Tooltip title={endpoint}>
                      <Typography
                        variant="body2"
                        noWrap
                        sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
                      >
                        {endpoint}
                      </Typography>
                    </Tooltip>
                  </TableCell>

                  <TableCell sx={{ minWidth: 50 }}>
                    <Typography variant="body2">{stepNumber ? `${stepNumber}` : '-'}</Typography>
                  </TableCell>

                  <TableCell align="center">
                    <IconButton onClick={() => setSelectedItem(item)} size="small">
                      <Visibility sx={{ color: theme.palette.text.secondary }} />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {filteredItems.length === 0 && (
          <Stack direction="row" justifyContent="center" my={4}>
            <Typography color="text.secondary">No hay registros disponibles.</Typography>
          </Stack>
        )}
      </TableContainer>

      <Drawer
        anchor="right"
        open={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        slotProps={{ paper: { sx: { width: 700, p: 3 } } }}
      >
        {selectedItem && (
          <>
            <Box display="flex" justifyContent="space-between" mb={2}>
              <Typography variant="h6">Detalles del Log</Typography>
              <IconButton onClick={() => setSelectedItem(null)}>
                <CloseIcon />
              </IconButton>
            </Box>
            <Divider sx={{ mb: 2 }} />

            <JsonViewer
              data={selectedItem.data || {}}
              name="Full Data Payload"
              defaultExpanded={true}
            />
          </>
        )}
      </Drawer>
    </Box>
  );
};

export default HistoryTable;
