import React from 'react';
import { Typography, Stack, Tooltip } from '@mui/material';
import type { ValidValue } from './FieldsForm';
import { processDynamicCatalogUrl } from '../../helpers/catalog-utils';
import { FieldOutput } from '../../apis/responses/operation-response';

interface CatalogTagsProps {
  field: FieldOutput;
  validValues?: { id: string | number; name: string }[];
  requestPreview?: string;
  formData?: Record<string, string | number | boolean | ValidValue | null>;
}

export const CatalogTags: React.FC<CatalogTagsProps> = ({ field, requestPreview, formData }) => {
  const source = field.sourceUrl ?? null;
  if (!source) return null;
  const showPreview = source.includes('{');
  const preview = showPreview
    ? (requestPreview ?? processDynamicCatalogUrl(source, formData ?? {}))
    : undefined;
  return (
    <Stack direction="row" gap={1} flexWrap="wrap">
      <Tooltip title={source}>
        <Typography
          variant="caption"
          sx={{
            bgcolor: source.includes('{') ? 'info.light' : 'success.light',
            color: source.includes('{') ? 'info.contrastText' : 'success.contrastText',
            px: 1,
            py: 0.5,
            borderRadius: 1,
            fontSize: 10,
            fontWeight: 600,
            maxWidth: 350,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          <span>{source.includes('{') ? 'DYNAMIC-SOURCE' : 'SOURCE'}</span>
        </Typography>
      </Tooltip>
      {showPreview && (
        <Tooltip title={preview}>
          <Typography
            variant="caption"
            sx={{
              bgcolor: 'warning.light',
              color: 'warning.contrastText',
              px: 1,
              py: 0.5,
              borderRadius: 1,
              fontSize: 10,
              fontWeight: 600,
              maxWidth: 350,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            REQUEST
          </Typography>
        </Tooltip>
      )}
    </Stack>
  );
};

export default CatalogTags;
