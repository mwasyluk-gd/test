import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Drawer,
  Typography,
  Divider,
  Box,
  Pagination,
  Stack,
  TextField,
  InputAdornment,
} from '@mui/material';
import { Visibility, Search as SearchIcon, Close as CloseIcon } from '@mui/icons-material';
import { TrackingItem, TrackingResponse } from '../apis/responses/tracking-response';
import JsonViewer from './JsonViewer';
import { useTheme } from '@mui/material/styles';

interface Props {
  trackingData?: TrackingResponse | null;
  page: number;
  onPageChange: (page: number) => void;
}

const filterTrackingJson = (data: any, searchTerm: string): any => {
  if (!searchTerm) return data;
  if (typeof data !== 'object' || data === null) return data;

  const term = searchTerm.toLowerCase();

  if (Array.isArray(data)) {
    const isFieldOutputArray =
      data.length > 0 && ('PropertyName' in data[0] || 'FieldName' in data[0]);

    if (isFieldOutputArray) {
      const filtered = data.filter((item) => {
        const propertyMatch = item.PropertyName?.toLowerCase().includes(term);

        const fieldNameMatch = item.FieldName?.toLowerCase().includes(term);

        const valueMatch = String(item.Value ?? '')
          .toLowerCase()
          .includes(term);

        return propertyMatch || fieldNameMatch || valueMatch;
      });

      return filtered.length > 0 ? filtered : undefined;
    }

    const filteredArray = data
      .map((item) => filterTrackingJson(item, searchTerm))
      .filter((item) => item !== undefined);

    return filteredArray.length > 0 ? filteredArray : undefined;
  }

  const filteredObject: any = {};
  let hasMatch = false;

  Object.keys(data).forEach((key) => {
    if (key.toLowerCase().includes(term)) {
      filteredObject[key] = data[key];
      hasMatch = true;
      return;
    }

    const filteredValue = filterTrackingJson(data[key], searchTerm);

    if (
      filteredValue !== undefined &&
      filteredValue !== null &&
      (typeof filteredValue !== 'object' || Object.keys(filteredValue).length > 0)
    ) {
      filteredObject[key] = filteredValue;
      hasMatch = true;
    }
  });

  return hasMatch ? filteredObject : undefined;
};

const TrackingTable: React.FC<Props> = ({ trackingData, page, onPageChange }) => {
  const [selected, setSelected] = useState<TrackingItem | null>(null);
  const [fieldSearch, setFieldSearch] = useState('');
  const theme = useTheme();

  const filteredRequest = useMemo(() => {
    if (!selected) return {};
    return filterTrackingJson(selected.data.request || {}, fieldSearch) || {};
  }, [selected, fieldSearch]);

  const filteredContent = useMemo(() => {
    if (!selected) return {};
    return filterTrackingJson(selected.data.content || {}, fieldSearch) || {};
  }, [selected, fieldSearch]);

  if (!trackingData) return null;

  const { items, totalPages } = trackingData.res;

  const handlePageChange = (_: any, value: number) => {
    onPageChange(value);
  };

  const handleCloseDrawer = () => {
    setSelected(null);
    setFieldSearch('');
  };

  return (
    <>
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>
                <b>Fecha</b>
              </TableCell>
              <TableCell>
                <b>Origen</b>
              </TableCell>
              <TableCell>
                <b>Descripción</b>
              </TableCell>
              <TableCell>
                <b>Estado</b>
              </TableCell>
              <TableCell>
                <b>Servicio</b>
              </TableCell>
              <TableCell align="center">
                <b>Acciones</b>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items?.map((item) => (
              <TableRow key={item.id} hover>
                <TableCell>
                  {new Date(item.date || Date.now()).toLocaleDateString()}{' '}
                  {new Date(item.date || Date.now()).toLocaleTimeString(undefined, {
                    hour12: false,
                  })}
                </TableCell>
                <TableCell>{item.type}</TableCell>
                <TableCell>{item.description}</TableCell>
                <TableCell>{item.status}</TableCell>
                <TableCell>{item.source}</TableCell>
                <TableCell align="center">
                  <IconButton onClick={() => setSelected(item)}>
                    <Visibility sx={{ color: theme.palette.text.secondary }} />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {items.length < 1 && (
          <Stack direction="row" justifyContent="center" my={4}>
            <Typography>No encontramos resultados...</Typography>
          </Stack>
        )}

        <Stack direction="row" justifyContent="center" my={2}>
          <Pagination count={totalPages} page={page} onChange={handlePageChange} color="primary" />
        </Stack>
      </TableContainer>

      <Drawer
        anchor="right"
        open={!!selected}
        onClose={handleCloseDrawer}
        slotProps={{ paper: { sx: { width: 700, p: 3 } } }}
      >
        {selected && (
          <>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
              <div>
                <Typography variant="h5" gutterBottom>
                  Detalles de Tracking
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                  [{selected.description}]
                </Typography>
              </div>
              <IconButton onClick={handleCloseDrawer}>
                <CloseIcon />
              </IconButton>
            </Box>

            <Divider sx={{ mb: 2 }} />

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2">
                <b>ID:</b> {selected.id}
              </Typography>
              <Typography variant="body2">
                <b>Fecha:</b> {new Date(selected.date).toLocaleString()}
              </Typography>
              <Typography variant="body2">
                <b>ID de correlación:</b> {selected.correlationId}
              </Typography>
              <Typography variant="body2">
                <b>Origen:</b> {selected.type}
              </Typography>
              <Typography variant="body2">
                <b>Estado:</b> {selected.status}
              </Typography>
              <Typography variant="body2">
                <b>Servicio:</b> {selected.source}
              </Typography>
              <Typography variant="body2">
                <b>Cliente:</b> {selected.client}
              </Typography>
              <Typography variant="body2">
                <b>Nivel:</b> {selected.data.level}
              </Typography>
              {selected.data.exception && (
                <Typography variant="body2" color="error">
                  <b>Excepción:</b> {selected.data.exception}
                </Typography>
              )}
            </Box>

            <Divider sx={{ mb: 2 }} />

            <JsonViewer data={filteredRequest} name="Request" defaultExpanded={true} />

            <Divider sx={{ my: 2 }} />

            <Box sx={{ mb: 2 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Buscar en campos..."
                value={fieldSearch}
                onChange={(e) => setFieldSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: fieldSearch && (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setFieldSearch('')}>
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              {fieldSearch && (
                <Typography
                  variant="caption"
                  color="primary"
                  sx={{ mt: 0.5, display: 'block', fontWeight: 600 }}
                >
                  Filtrando por: "{fieldSearch}"
                </Typography>
              )}
            </Box>

            <JsonViewer data={filteredContent} name="Content" defaultExpanded={true} />

            <Divider sx={{ my: 2 }} />
          </>
        )}
      </Drawer>
    </>
  );
};

export default TrackingTable;
