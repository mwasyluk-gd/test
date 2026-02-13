import React from 'react';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';
import { Link as RouterLink } from 'react-router-dom';
import { useBreadcrumbs } from '../../hooks/useBreadcrumbs';

export const AppBreadcrumbs: React.FC = () => {
  const breadcrumbs = useBreadcrumbs();

  return (
    <Box sx={{ ml: 2, display: { xs: 'none', md: 'block' } }}>
      <Breadcrumbs aria-label="breadcrumb">
        <Link
          component={RouterLink}
          underline="hover"
          color="inherit"
          to="/"
          sx={{ display: 'flex', alignItems: 'center' }}
        >
          Home
        </Link>
        {breadcrumbs.map((crumb) =>
          crumb.isLast ? (
            <Typography key={crumb.to} color="text.primary" fontWeight="bold">
              {crumb.name}
            </Typography>
          ) : (
            <Link
              key={crumb.to}
              component={RouterLink}
              underline="hover"
              color="inherit"
              to={crumb.to}
            >
              {crumb.name}
            </Link>
          ),
        )}
      </Breadcrumbs>
    </Box>
  );
};
