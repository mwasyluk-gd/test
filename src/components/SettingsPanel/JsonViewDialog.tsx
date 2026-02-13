import { Dialog, DialogTitle, IconButton, DialogContent } from '@mui/material';
import { useMemo } from 'react';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import { atomDark } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import { JsonViewDialogProps } from '../../types/SettingsPanel';
import CloseIcon from '@mui/icons-material/Close';

SyntaxHighlighter.registerLanguage('json', json);

export function JsonViewDialog({ open, onClose, envKey, environments }: JsonViewDialogProps) {
  const dialogEnvJsonString = useMemo(() => {
    if (!envKey || !environments[envKey]) return '';
    return JSON.stringify(environments[envKey], null, 2);
  }, [envKey, environments]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="json-viewer-title"
    >
      <DialogTitle id="json-viewer-title">JSON del Ambiente: {envKey}</DialogTitle>
      <IconButton
        aria-label="close"
        onClick={onClose}
        sx={{
          position: 'absolute',
          right: 16,
          top: 16,
          color: (theme) => theme.palette.grey[500],
        }}
      >
        <CloseIcon />
      </IconButton>
      <DialogContent>
        <SyntaxHighlighter
          language="json"
          style={atomDark}
          customStyle={{
            margin: 0,
            maxHeight: '70vh',
            overflow: 'auto',
            fontSize: '14px',
          }}
          showLineNumbers={true}
        >
          {dialogEnvJsonString}
        </SyntaxHighlighter>
      </DialogContent>
    </Dialog>
  );
}
