import {
  Box,
  Typography,
  Stack,
  Paper,
  alpha,
  Chip,
  Divider,
  useTheme,
  Pagination,
} from '@mui/material';
import React, { useState, useEffect } from 'react';
import { SearchIcon } from '../Svgs';
import { getCategoryColor } from '../../helpers/category-colors';
import { ErrorCardListProps } from '../../types/Error';
import { ERROR_CARDS_ITEMS_PER_PAGE } from '../../constants/documentation';

export const ErrorCardList = React.memo(({ errors, targetError }: ErrorCardListProps) => {
  const theme = useTheme();
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [errors]);

  useEffect(() => {
    if (targetError) {
      const index = errors.findIndex((e) => e.code === targetError);

      if (index !== -1) {
        const targetPage = Math.floor(index / ERROR_CARDS_ITEMS_PER_PAGE) + 1;

        if (targetPage !== page) {
          setPage(targetPage);
        }

        setTimeout(() => {
          const element = document.getElementById(targetError);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 100);
      }
    }
  }, [targetError, errors, page]);

  const handleChangePage = (_event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (errors.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8, opacity: 0.6 }}>
        <SearchIcon />
        <Typography variant="h6">No se encontraron errores</Typography>
        <Typography variant="body2">Intenta buscar con otros términos.</Typography>
      </Box>
    );
  }

  const count = Math.ceil(errors.length / ERROR_CARDS_ITEMS_PER_PAGE);
  const startIndex = (page - 1) * ERROR_CARDS_ITEMS_PER_PAGE;
  const currentErrors = errors.slice(startIndex, startIndex + ERROR_CARDS_ITEMS_PER_PAGE);

  return (
    <Stack spacing={4}>
      {count > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'end', pt: 2 }}>
          <Pagination
            count={count}
            page={page}
            onChange={handleChangePage}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}

      {currentErrors.map((error) => {
        const categoryColor = getCategoryColor(error.category);

        return (
          <Paper
            key={error.code}
            id={error.code}
            variant="outlined"
            sx={{
              p: 0,
              borderRadius: 3,
              overflow: 'hidden',
              borderColor: alpha(theme.palette.primary.main, 0.1),
              scrollMarginTop: '100px',
            }}
          >
            <Box
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.04),
                p: 2,
                px: 3,
                borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Box>
                <Stack direction="row" alignItems="center" spacing={1.5} mb={0.5}>
                  <Typography variant="h6" fontFamily="monospace" fontWeight="bold" color="primary">
                    {error.code}
                  </Typography>
                  <Chip
                    variant="outlined"
                    label={error.category}
                    size="small"
                    color={categoryColor}
                    sx={{
                      fontSize: 10,
                      height: 20,
                      fontWeight: 700,
                    }}
                  />
                </Stack>
                <Typography variant="subtitle1" fontWeight="600">
                  {error.title}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ p: 3, pl: 4 }}>
              <Typography
                sx={{ textAlign: 'start' }}
                variant="subtitle2"
                color="text.secondary"
                gutterBottom
              >
                Mensaje del Sistema
              </Typography>
              <Box
                sx={{
                  bgcolor: '#282c34',
                  color: '#abb2bf',
                  p: 1.5,
                  fontFamily: 'monospace',
                  fontSize: '0.85rem',
                  mb: 3,
                  textAlign: 'start',
                }}
              >
                {`"${error.message}"`}
              </Box>

              <Typography
                sx={{ textAlign: 'start' }}
                variant="subtitle2"
                color="text.secondary"
                gutterBottom
              >
                Descripción
              </Typography>
              <Typography variant="body2" paragraph sx={{ textAlign: 'start', lineHeight: 1.6 }}>
                {error.description}
              </Typography>

              <Divider sx={{ my: 2 }} />
              {error.solution && (
                <>
                  <Typography
                    variant="subtitle2"
                    color="success.main"
                    gutterBottom
                    fontWeight="bold"
                    sx={{ textAlign: 'start' }}
                  >
                    Solución Sugerida
                  </Typography>
                  <Typography sx={{ textAlign: 'start' }} variant="body2">
                    {error.solution}
                  </Typography>
                </>
              )}
            </Box>
          </Paper>
        );
      })}

      {count > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'end', pt: 2, pb: 4 }}>
          <Pagination
            count={count}
            page={page}
            onChange={handleChangePage}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}
    </Stack>
  );
});
