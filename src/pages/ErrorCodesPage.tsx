import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  InputAdornment,
  Chip,
  useTheme,
  CircularProgress,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ArticleIcon from '@mui/icons-material/Article';
import { errorCodes } from '../data/error-codes';
import { getCategoryColor } from '../helpers/category-colors';
import { ErrorCardList } from '../components/Docs/ErrorCardList';
import { SidebarList } from '../components/Docs/SidebarList';

export default function ErrorDictionaryPage() {
  const theme = useTheme();

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [targetErrorId, setTargetErrorId] = useState<string | null>(null);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  const filteredErrors = useMemo(() => {
    const term = debouncedSearchTerm.toLowerCase();

    if (!term && !selectedCategory) return errorCodes;

    return errorCodes.filter((error) => {
      const matchesSearch =
        !term ||
        error.code.toLowerCase().includes(term) ||
        error.title.toLowerCase().includes(term) ||
        error.message.toLowerCase().includes(term);

      const matchesCategory = selectedCategory ? error.category === selectedCategory : true;

      return matchesSearch && matchesCategory;
    });
  }, [debouncedSearchTerm, selectedCategory]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(errorCodes.map((e) => e.category)));
    return ['Todos', ...cats];
  }, []);

  const handleScrollTo = useCallback((id: string) => {
    setTargetErrorId(id);
  }, []);

  return (
    <Container maxWidth={false}>
      <Box
        sx={{
          display: 'flex',
          height: '100%',
          gap: 4,
        }}
      >
        <Box
          sx={{
            width: 280,
            flexShrink: 0,
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            borderRight: `1px solid ${theme.palette.divider}`,
            pr: 3,
            overflowY: 'auto',
            textAlign: 'start',
          }}
        >
          <Typography
            variant="h6"
            fontWeight="bold"
            sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <ArticleIcon color="primary" /> Diccionario
          </Typography>

          <TextField
            fullWidth
            placeholder="Buscar error..."
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
              endAdornment:
                searchTerm !== debouncedSearchTerm ? (
                  <InputAdornment position="end">
                    <CircularProgress size={16} />
                  </InputAdornment>
                ) : null,
            }}
            sx={{ mb: 3 }}
          />

          <Typography
            variant="caption"
            fontWeight="bold"
            color="text.secondary"
            sx={{ mb: 1, textTransform: 'uppercase' }}
          >
            Categorías
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat || (cat === 'Todos' && !selectedCategory);
              const chipColor = cat === 'Todos' ? 'primary' : getCategoryColor(cat);

              return (
                <Chip
                  key={cat}
                  label={cat}
                  size="small"
                  onClick={() => setSelectedCategory(cat === 'Todos' ? null : cat)}
                  color={isSelected ? chipColor : 'default'}
                  variant={isSelected ? 'filled' : 'outlined'}
                  sx={{ cursor: 'pointer' }}
                />
              );
            })}
          </Box>

          <Typography
            variant="caption"
            fontWeight="bold"
            color="text.secondary"
            sx={{ mb: 1, textTransform: 'uppercase' }}
          >
            Índice
          </Typography>

          <SidebarList errors={filteredErrors} onScrollTo={handleScrollTo} />
        </Box>

        <Box sx={{ flexGrow: 1, overflowY: 'auto', pr: '32px' }}>
          <Box sx={{ maxHeight: 100 }}>
            <Typography textAlign="start" variant="h4" fontWeight="800" gutterBottom>
              TransNetwork: Errores y codigos de respuesta
            </Typography>
            <Typography textAlign="start" variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Referencia completa de los códigos de error que la API de TransNetwork puede retornar.
              <br />
              Utilice el código para identificar la causa raíz y la solución sugerida.
            </Typography>

            <ErrorCardList errors={filteredErrors} targetError={targetErrorId} />
          </Box>
        </Box>
      </Box>
    </Container>
  );
}
