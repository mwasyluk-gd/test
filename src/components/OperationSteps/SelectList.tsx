import { Box, Typography, CircularProgress, Grid } from '@mui/material';
import { CustomListItem } from './CustomListItem';

interface SelectListProps<T> {
  items: T[];
  isLoading?: boolean;
  error?: unknown;
  onSelect: (item: T) => void;
  getItemName: (item: T) => string;
  getItemId: (item: T) => string;
  getItemRightContent?: (item: T) => React.ReactNode;
  getItemDescription?: (item: T) => string;
  getItemIcon?: (item: T) => React.ReactNode;
  emptyMessage: string;
  errorMessage: string;
}

export function SelectList<T>({
  items,
  isLoading,
  error,
  onSelect,
  getItemName,
  getItemId,
  getItemRightContent,
  getItemDescription,
  getItemIcon,
  emptyMessage,
  errorMessage,
}: SelectListProps<T>) {
  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography color="error" align="center">
        {errorMessage}
      </Typography>
    );
  }

  if (items.length === 0) {
    return (
      <Typography color="text.secondary" align="center">
        {emptyMessage}
      </Typography>
    );
  }

  return (
    <Box display="flex" justifyContent="center" alignItems="center" width="100%">
      <Box maxWidth="1300px" width="100%">
        <Grid container spacing={2} justifyContent="center">
          {items.map((item) => (
            <Grid key={getItemId(item)}>
              <Box minHeight={150} height="100%" display="flex" alignItems="stretch">
                <CustomListItem
                  name={getItemName(item)}
                  onClick={() => onSelect(item)}
                  description={getItemDescription ? getItemDescription(item) : undefined}
                  icon={getItemIcon ? getItemIcon(item) : undefined}
                  rightContent={getItemRightContent ? getItemRightContent(item) : undefined}
                />
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}
