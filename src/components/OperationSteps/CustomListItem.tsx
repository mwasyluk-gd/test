import { Paper, Typography, Box, Stack, lighten, useTheme } from '@mui/material';
import React from 'react';

interface CustomListItemProps {
  name: string;
  description?: string;
  icon?: React.ReactNode;
  onClick: () => void;
  sx?: object;
  rightContent?: React.ReactNode;
}

export const CustomListItem: React.FC<CustomListItemProps> = ({
  name,
  description,
  icon,
  onClick,
  sx,
  rightContent,
}) => {
  const theme = useTheme();
  return (
    <Paper
      elevation={2}
      onClick={onClick}
      sx={{
        minWidth: '250px',
        height: '125px',
        py: 2,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        cursor: 'pointer',
        transition: 'box-shadow 0.2s, border-color 0.2s, background 0.2s',
        overflow: 'hidden',
        position: 'relative',
        '&:hover': {
          boxShadow: 6,
          bgcolor: lighten(theme.palette.background.paper, 0.05),
        },
        ...sx,
      }}
    >
      {rightContent && (
        <Box sx={{ position: 'absolute', top: 8, right: 8, flexShrink: 0 }}>{rightContent}</Box>
      )}

      {icon && (
        <Box
          sx={{
            color: theme.palette.primary.main,
            '& .MuiSvgIcon-root': { fontSize: '2.5rem' },
          }}
        >
          {icon}
        </Box>
      )}

      <Stack spacing={1} sx={{ flexGrow: 1, justifyContent: 'center' }}>
        <Typography
          fontWeight={700}
          color="primary.main"
          sx={{ overflowWrap: 'break-word', wordBreak: 'break-word' }}
        >
          {name}
        </Typography>

        {description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              overflowWrap: 'break-word',
              wordBreak: 'break-word',
              fontSize: '0.8rem',
            }}
          >
            {description}
          </Typography>
        )}
      </Stack>
    </Paper>
  );
};
