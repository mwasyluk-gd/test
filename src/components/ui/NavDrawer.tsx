import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Box,
  Toolbar,
  Typography,
  Divider,
} from '@mui/material';
import {
  Home,
  NoteAdd as NoteAddIcon,
  History as HistoryIcon,
  VerifiedUser as VerifiedUserIcon,
  Tune as TuneIcon,
  DarkMode,
  LightMode,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { useColorMode } from '../../providers/ThemeContext';
import { useAppStore } from '../../store';
import { NavDrawerProps } from '../../types/AppHeader';

const drawerSections = [
  {
    header: 'General',
    items: [{ name: 'Dashboard', path: '/dashboard', icon: Home }],
  },
  {
    header: 'Operaciones',
    items: [
      { name: 'Nueva Operación', path: '/operation', icon: NoteAddIcon, action: 'newOperation' },
      { name: 'Historial', path: '/history', icon: HistoryIcon },
      { name: 'Autorizaciones', path: '/authorizations', icon: VerifiedUserIcon },
    ],
  },
  {
    header: 'Sistema',
    items: [
      { name: 'Configuración', path: '/settings', icon: TuneIcon },
      { name: 'Alternar tema', action: 'toggleTheme', icon: DarkMode },
    ],
  },
];

export const NavDrawer: React.FC<NavDrawerProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const { mode, toggleColorMode } = useColorMode();
  const { resetOperation } = useAppStore();

  const handleNavigation = (path: string, action?: string) => {
    if (action === 'newOperation') {
      resetOperation();
    }
    if (action === 'toggleTheme') {
      toggleColorMode();
    } else {
      navigate(path);
    }
    onClose({} as React.MouseEvent);
  };

  return (
    <Drawer anchor="left" open={open} onClose={onClose}>
      <Box sx={{ width: 300 }} role="presentation">
        <Toolbar>
          <Typography variant="h6" color="primary" fontWeight="bold">
            Interfaz de Remesas
          </Typography>
        </Toolbar>
        <Divider />

        {drawerSections.map((section, index) => (
          <React.Fragment key={section.header}>
            <List subheader={<ListSubheader>{section.header}</ListSubheader>}>
              {section.items.map((item) => {
                const isToggleTheme = item.action === 'toggleTheme';
                const IconComponent =
                  isToggleTheme && mode === 'light'
                    ? DarkMode
                    : isToggleTheme && mode === 'dark'
                      ? LightMode
                      : item.icon;

                return (
                  <ListItem disablePadding key={item.name}>
                    <ListItemButton
                      onClick={() => handleNavigation(item.path || '', item.action)}
                      selected={location.pathname === item.path}
                    >
                      <ListItemIcon>
                        <IconComponent sx={{ color: theme.palette.text.secondary }} />
                      </ListItemIcon>
                      <ListItemText primary={item.name} />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
            {index < drawerSections.length - 1 && <Divider />}
          </React.Fragment>
        ))}
      </Box>
    </Drawer>
  );
};
