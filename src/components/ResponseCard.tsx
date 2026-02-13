import { useState } from 'react';
import {
  Card,
  Typography,
  Stack,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  IconButton,
  Tooltip,
  Snackbar,
  Alert,
} from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import type { ErrorResponse } from '../apis/responses/operation-response';
import { useTheme } from '@mui/material/styles';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import { atomDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { ApiBusinessError } from '../types/Error';

SyntaxHighlighter.registerLanguage('json', json);

export function ResponseCard({ title, response }: { title: string; response: any }) {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
  const [openToast, setOpenToast] = useState(false);

  if (!response) return null;
  let displayResponse = response;

  if (response instanceof ApiBusinessError) {
    displayResponse = response.responseData;
  }

  const jsonString = JSON.stringify(displayResponse, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setOpenToast(true);
  };

  const handleCloseToast = (_?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') return;
    setOpenToast(false);
  };

  const isError = (() => {
    if (response instanceof ApiBusinessError) return true;

    if (!displayResponse) return false;
    if (typeof displayResponse === 'object' && displayResponse !== null) {
      const r = displayResponse as Record<string, unknown>;
      if (typeof r.status === 'number' && r.status >= 400) return true;
      if (r.success === false) return true;
    }
    return false;
  })();

  const renderErrors = (() => {
    const res = displayResponse as { success?: boolean; errors?: ErrorResponse[] };
    if (res && res.success === false && Array.isArray(res.errors) && res.errors.length > 0) {
      return (
        <Stack
          gap={1}
          sx={{
            mb: 2,
            background: isLight ? theme.palette.error.light : 'rgba(211, 47, 47, 0.2)',
            borderRadius: 2,
            p: 2,
            alignItems: 'flex-start',
          }}
        >
          <Typography
            variant="subtitle2"
            color={isLight ? 'error.dark' : 'error.light'}
            fontWeight={700}
            sx={{ textAlign: 'left' }}
          >
            Errores:
          </Typography>
          <List sx={{ pl: 2, width: '100%' }}>
            {res.errors.map((err: ErrorResponse, idx: number) => (
              <ListItem key={idx} sx={{ p: 0, alignItems: 'flex-start' }}>
                <ListItemIcon sx={{ minWidth: 28, color: 'error.main', mt: '2px' }}>
                  <ErrorOutlineIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography
                      variant="body2"
                      color={isLight ? 'text.primary' : 'error.light'}
                      sx={{ textAlign: 'left' }}
                    >
                      [{err.errorCode}] {err.errorDescription}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Stack>
      );
    }
    return null;
  })();

  const statusIcon = (() => {
    if (isError) {
      return <ErrorOutlineIcon sx={{ color: theme.palette.error.main, mr: 1, fontSize: 32 }} />;
    }
    const res = response as { success?: boolean };
    if (res && typeof res.success === 'boolean') {
      return res.success ? (
        <CheckCircleIcon sx={{ color: 'success.main', mr: 1 }} />
      ) : (
        <CancelIcon sx={{ color: theme.palette.error.main, mr: 1 }} />
      );
    }
    return null;
  })();

  return (
    <Card
      sx={
        isError
          ? {
              mt: 2,
              background: theme.palette.error.dark,
              borderRadius: 2,
              p: 2,
              boxShadow: 3,
              border: '3px solid',
              borderColor: theme.palette.error.main,
            }
          : {
              mt: 2,
              background: theme.palette.background.paper,
              color: theme.palette.text.primary,
              borderRadius: 2,
              p: 2,
              boxShadow: 3,
            }
      }
    >
      {renderErrors}

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'left' }}>
          {statusIcon}
          <Typography
            variant="h6"
            sx={{
              color: theme.palette.text.primary,
              textAlign: 'left',
              fontWeight: 700,
            }}
          >
            {title}
          </Typography>
        </Box>

        <Tooltip title="Copiar JSON">
          <IconButton onClick={handleCopy} size="small">
            <ContentCopyIcon
              fontSize="small"
              sx={{ color: isError ? 'inherit' : 'action.active', opacity: 0.7 }}
            />
          </IconButton>
        </Tooltip>
      </Box>

      <Box
        sx={{
          '& pre': {
            margin: '0 !important',
            borderRadius: 3,
            fontSize: '14px',
            backgroundColor: 'transparent !important',
          },
        }}
      >
        <SyntaxHighlighter
          language="json"
          style={isLight ? oneLight : atomDark}
          customStyle={{
            padding: '16px',
            overflowX: 'auto',
            backgroundColor: 'transparent !important',
          }}
          showLineNumbers={false}
        >
          {jsonString}
        </SyntaxHighlighter>
      </Box>

      <Snackbar
        open={openToast}
        autoHideDuration={2000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseToast} severity="success" sx={{ width: '100%' }}>
          JSON copiado al portapapeles
        </Alert>
      </Snackbar>
    </Card>
  );
}
