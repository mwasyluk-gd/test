import React, { useState, useEffect } from 'react';
import { List, ListItemButton, ListItemText, Box, Pagination } from '@mui/material';
import { ErrorDefinition } from '../../types/Error';
import { SIDE_BAR_ITEMS_PER_PAGE } from '../../constants/documentation';

export const SidebarList = React.memo(
  ({ errors, onScrollTo }: { errors: ErrorDefinition[]; onScrollTo: (id: string) => void }) => {
    const [page, setPage] = useState(1);

    useEffect(() => {
      setPage(1);
    }, [errors]);

    const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
      setPage(value);
    };

    const count = Math.ceil(errors.length / SIDE_BAR_ITEMS_PER_PAGE);
    const startIndex = (page - 1) * SIDE_BAR_ITEMS_PER_PAGE;
    const currentErrors = errors.slice(startIndex, startIndex + SIDE_BAR_ITEMS_PER_PAGE);

    return (
      <Box>
        <List sx={{ height: 560 }} dense>
          {currentErrors.map((error) => (
            <ListItemButton
              key={error.code}
              onClick={() => onScrollTo(error.code)}
              sx={{ borderRadius: 1 }}
            >
              <ListItemText
                primary={error.code}
                secondary={error.title}
                primaryTypographyProps={{
                  fontWeight: 600,
                  color: 'primary.main',
                  fontSize: '0.7rem',
                }}
                secondaryTypographyProps={{ noWrap: true, fontSize: '0.75rem' }}
              />
            </ListItemButton>
          ))}
        </List>

        {count > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 1 }}>
            <Pagination
              count={count}
              page={page}
              onChange={handlePageChange}
              color="primary"
              size="small"
              siblingCount={0}
              boundaryCount={1}
            />
          </Box>
        )}
      </Box>
    );
  },
);
