import React, { useState } from 'react';
import { Box, Typography, IconButton, Tooltip } from '@mui/material';
import { ChevronRight, ExpandMore, ContentCopy, Check } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

type JsonValue = string | number | boolean | null | JsonObject | JsonArray;
type JsonObject = { [key: string]: JsonValue };
type JsonArray = JsonValue[];

type ValueType = 'string' | 'number' | 'boolean' | 'null' | 'object' | 'array';

interface JsonViewerProps {
  data: JsonValue;
  name?: string;
  defaultExpanded?: boolean;
}

const JsonViewer: React.FC<JsonViewerProps> = ({
  data,
  name = 'root',
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState<boolean>(defaultExpanded);
  const [copied, setCopied] = useState<boolean>(false);

  const tryParseJson = (value: JsonValue): JsonValue => {
    if (typeof value !== 'string') return value;

    const trimmed = value.trim();
    if (
      (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
      (trimmed.startsWith('[') && trimmed.endsWith(']'))
    ) {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  };

  const processedData = tryParseJson(data);

  const getValueType = (value: JsonValue): ValueType => {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    return typeof value as ValueType;
  };

  const formatValue = (value: JsonValue, type: ValueType): string => {
    if (type === 'null') return 'null';
    if (type === 'string') return `"${value}"`;
    if (type === 'boolean' || type === 'number') return String(value);
    return String(value);
  };

  const getValueColor = (type: ValueType): string => {
    const colors: Record<ValueType, string> = {
      string: '#22863a',
      number: '#005cc5',
      boolean: '#d73a49',
      null: '#6f42c1',
      object: '#24292e',
      array: '#24292e',
    };
    return colors[type];
  };

  const handleCopy = (e: React.MouseEvent<HTMLButtonElement>): void => {
    e.stopPropagation();
    navigator.clipboard.writeText(JSON.stringify(processedData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const theme = useTheme();
  const type = getValueType(processedData);
  const isExpandable = type === 'object' || type === 'array';
  const isEmpty = isExpandable && Object.keys(processedData as JsonObject | JsonArray).length === 0;

  const isSerializedJson = data !== processedData;

  if (isEmpty) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', py: 0.5, px: 1, ml: 0 }}>
        <Typography
          variant="body2"
          sx={{ fontWeight: 500, color: theme.palette.text.primary, mr: 1 }}
        >
          {name}:
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontFamily: 'monospace',
            color: theme.palette.text.secondary,
            fontSize: '0.875rem',
          }}
        >
          {type === 'array' ? '[]' : '{}'}
        </Typography>
      </Box>
    );
  }

  if (!isExpandable) {
    const stringValue = formatValue(processedData, type);
    const isLongString = type === 'string' && stringValue.length > 100;

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', py: 0.5, px: 1, ml: 0, gap: 1 }}>
        <Typography
          variant="body2"
          sx={{ fontWeight: 500, color: theme.palette.text.primary, flexShrink: 0 }}
        >
          {name}:
        </Typography>
        {isLongString && (
          <Tooltip title={copied ? 'Copiado!' : 'Copiar valor'}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                navigator.clipboard.writeText(String(processedData));
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              sx={{ p: 0.5, flexShrink: 0 }}
            >
              {copied ? (
                <Check fontSize="small" sx={{ color: 'success.main' }} />
              ) : (
                <ContentCopy
                  fontSize="small"
                  sx={{ color: theme.palette.text.secondary, fontSize: '0.875rem' }}
                />
              )}
            </IconButton>
          </Tooltip>
        )}
        <Box
          sx={{
            overflow: 'auto',
            maxWidth: isLongString ? '500px' : 'none',
            '&::-webkit-scrollbar': {
              height: '6px',
            },
            '&::-webkit-scrollbar-track': {
              bgcolor: 'grey.100',
              borderRadius: 1,
            },
            '&::-webkit-scrollbar-thumb': {
              bgcolor: 'grey.400',
              borderRadius: 1,
              '&:hover': {
                bgcolor: 'grey.500',
              },
            },
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontFamily: 'monospace',
              color: getValueColor(type),
              fontSize: '0.875rem',
              whiteSpace: isLongString ? 'nowrap' : 'normal',
              wordBreak: isLongString ? 'normal' : 'break-word',
            }}
          >
            {stringValue}
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ my: 0.5, ml: 0 }}>
      <Box
        onClick={() => setExpanded(!expanded)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          py: 0.75,
          px: 1,
          ml: 0,
          borderRadius: 1,
          cursor: 'pointer',
          '&:hover': {
            bgcolor: 'action.hover',
          },
          transition: 'background-color 0.2s',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', color: theme.palette.text.secondary }}>
          {expanded ? <ExpandMore fontSize="small" /> : <ChevronRight fontSize="small" />}
        </Box>

        <Typography variant="body2" sx={{ fontWeight: 500, color: theme.palette.text.primary }}>
          {name}:
        </Typography>

        {isSerializedJson && (
          <Typography
            variant="caption"
            sx={{
              color: 'warning.main',
              bgcolor: 'warning.lighter',
              px: 0.75,
              py: 0.25,
              borderRadius: 0.5,
              fontSize: '0.7rem',
              fontWeight: 500,
            }}
          >
            JSON parseado
          </Typography>
        )}

        <Typography variant="caption" sx={{ color: theme.palette.text.secondary, ml: 0.5 }}>
          {type === 'array'
            ? `[${(processedData as JsonArray).length}]`
            : `{${Object.keys(processedData as JsonObject).length}}`}
        </Typography>

        {!isEmpty && (
          <Tooltip title={copied ? 'Copiado!' : 'Copiar JSON'}>
            <IconButton size="small" onClick={handleCopy} sx={{ ml: 'auto', p: 0.5 }}>
              {copied ? (
                <Check fontSize="small" sx={{ color: 'success.main' }} />
              ) : (
                <ContentCopy fontSize="small" sx={{ color: theme.palette.text.secondary }} />
              )}
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {expanded && !isEmpty && (
        <Box
          sx={{
            ml: 3,
            borderLeft: 2,
            borderColor: 'divider',
            pl: 2,
            mt: 0.5,
          }}
        >
          {type === 'array'
            ? (processedData as JsonArray).map((item, index) => (
                <JsonViewer key={index} data={item} name={`[${index}]`} />
              ))
            : Object.entries(processedData as JsonObject).map(([key, value]) => (
                <JsonViewer key={key} data={value} name={key} />
              ))}
        </Box>
      )}
    </Box>
  );
};

export default JsonViewer;
