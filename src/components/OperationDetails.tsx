import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography, Button, Chip } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTrackedOperation } from '../hooks/useTrackedOperation';
import { ResponseCard } from './ResponseCard';
import TrackingTable from './TrackingTable';
import SelectField from './Form/SelectField';
import { ValidValue } from '../apis/responses/operation-response';
import { TrackingResponse } from '../apis/responses/tracking-response';

export interface OperationDetailsProps {
  operationId: string;
}

interface ProblemDetail {
  status: number;
  type: string;
  title: string;
  detail: string;
}

function isProblemDetail(obj: unknown): obj is ProblemDetail {
  return (
    obj !== null &&
    typeof obj === 'object' &&
    'status' in obj &&
    'type' in obj &&
    'title' in obj &&
    'detail' in obj
  );
}

export const OperationDetails: React.FC<OperationDetailsProps> = ({ operationId }) => {
  const [page, setPage] = useState(1);
  const [sourceFilter, setSourceFilter] = useState<ValidValue>({} as ValidValue);

  const { data, isLoading, error, refetch, isFetching, dataUpdatedAt } = useTrackedOperation(
    operationId,
    page,
  );

  useEffect(() => {
    setSourceFilter({} as ValidValue);
  }, [data]);

  const validValues = useMemo(() => {
    const items = data?.res?.items ?? [];
    const sources = Array.from(new Set(items.map((item) => item.source)));
    return sources.map((source, index) => {
      return {
        id: `${index + 1}`,
        name: source,
      };
    }) as ValidValue[];
  }, [data]);

  const trackingData = useMemo(() => {
    const items = data?.res?.items ?? [];
    const filtered = items.filter((i) => {
      if (sourceFilter.id && sourceFilter.name) {
        return i.source === sourceFilter.name;
      }
      return true;
    });
    return {
      ...data,
      res: {
        ...data?.res,
        items: filtered,
      },
    };
  }, [data, sourceFilter]);

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography
            fontWeight={600}
            variant="body2"
            sx={{
              fontSize: 13,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              display: 'block',
              textAlign: 'left',
            }}
          >
            {'Source'}
          </Typography>
          <SelectField
            placeholder={'Selecciona Source'}
            value={sourceFilter.id}
            fieldId={sourceFilter.id}
            onChange={validValues?.length > 0 ? (value) => setSourceFilter(value) : () => {}}
            validValues={validValues}
            sx={{
              maxWidth: 300,
              fontSize: 13,
              height: 32,
            }}
          />
          {(dataUpdatedAt > 0 || error) && (
            <Chip
              label={`Última actualización: ${new Date(dataUpdatedAt || Date.now()).toLocaleDateString()} ${new Date(dataUpdatedAt || Date.now()).toLocaleTimeString(undefined, { hour12: false })}`}
              color="info"
              size="small"
              variant="outlined"
            />
          )}
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => refetch()}
          disabled={isFetching || !operationId}
          size="small"
        >
          Actualizar
        </Button>
      </Box>

      {isLoading || isFetching ? (
        <Typography>Cargando detalles de operación...</Typography>
      ) : error ? (
        <Typography color="text.secondary">No hay detalles de operación disponibles.</Typography>
      ) : isProblemDetail(data) ? (
        <ResponseCard title="Detalles de la Operación" response={data} />
      ) : (
        <TrackingTable
          trackingData={trackingData as TrackingResponse}
          page={page}
          onPageChange={setPage}
        />
      )}
    </>
  );
};
