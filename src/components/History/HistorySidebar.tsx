import React from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  IconButton,
  Paper,
  Divider,
} from '@mui/material';
import { Delete as DeleteIcon, History as HistoryIcon } from '@mui/icons-material';
import { SavedOperation } from '../../hooks/useSavedOperation';

interface Props {
  savedOps: SavedOperation[];
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  selectedId: string;
}

const HistorySidebar: React.FC<Props> = ({ savedOps, onSelect, onDelete, selectedId }) => {
  return (
    <Paper variant="outlined" sx={{ height: '100%', minWidth: 400, minHeight: 400 }}>
      <Box p={2} display="flex" alignItems="center" gap={1}>
        <HistoryIcon color="primary" />
        <Typography variant="subtitle1" fontWeight="bold">
          Guardados
        </Typography>
      </Box>
      <Divider />

      {savedOps.length === 0 ? (
        <Box p={3} textAlign="center">
          <Typography variant="body2" color="text.secondary">
            No hay operaciones guardadas.
          </Typography>
        </Box>
      ) : (
        <List dense sx={{ maxHeight: 600, overflow: 'auto' }}>
          {savedOps.map((op) => (
            <ListItem
              key={op.id}
              secondaryAction={
                <IconButton
                  edge="end"
                  aria-label="delete"
                  size="small"
                  onClick={() => onDelete(op.id)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              }
              disablePadding
            >
              <ListItemButton selected={op.id === selectedId} onClick={() => onSelect(op.id)}>
                <ListItemText
                  primary={op.id}
                  secondary={new Date(op.date).toLocaleDateString()}
                  primaryTypographyProps={{
                    variant: 'body2',
                    style: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      )}
    </Paper>
  );
};

export default HistorySidebar;
