import { createTheme } from '@mui/material/styles';
import '@fontsource/inter/300.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/700.css';

const lightColors = {
  primary: '#424242',
  primaryLight: '#0288d1',
  secondary: '#7b1fa2',
  background: '#F9FAFB',
  backgroundLight: '#FFFFFF',
  grayLight: '#E0E0E0',
  disabled: '#9e9e9e',
  paper: '#FFFFFF',
  textPrimary: '#121212',
  textSecondary: '#616161',
  activeBackground: '#e0f7fa',
  hoverBackground: '#b2ebf2',
};

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: lightColors.primary,
      light: lightColors.primaryLight,
    },
    secondary: {
      main: lightColors.secondary,
      light: '#f3e5f5',
    },
    background: {
      default: lightColors.background,
      paper: lightColors.paper,
    },
    text: {
      primary: lightColors.textPrimary,
      secondary: lightColors.textSecondary,
      disabled: lightColors.disabled,
    },
    info: {
      main: '#1876d2',
      light: '#1875d215',
      dark: '#0080ff69',
    },
    warning: {
      main: '#ed6c02',
      dark: '#ed6c0215',
    },
    success: {
      main: '#67da6dff',
      light: '#ffffff15',
    },
    error: {
      main: '#d32f2f',
      dark: '#d32f2f15',
    },
    divider: lightColors.grayLight,
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700, color: lightColors.textPrimary },
    h2: { fontWeight: 700, color: lightColors.textPrimary },
    h3: { fontWeight: 700, color: lightColors.textPrimary },
    h4: { fontWeight: 700, color: lightColors.textPrimary },
    h5: { fontWeight: 700, color: lightColors.textPrimary },
    h6: { fontWeight: 700, color: lightColors.textPrimary },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  components: {
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        size: 'small',
      },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: lightColors.grayLight,
              borderWidth: '1px',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: lightColors.textSecondary,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: lightColors.primaryLight,
              borderWidth: '2px',
            },
          },
        },
      },
    },
    MuiInput: {
      styleOverrides: {
        underline: {
          '&:before': {
            borderBottomColor: lightColors.grayLight,
          },
          '&:hover:not(.Mui-disabled):before': {
            borderBottomColor: lightColors.textPrimary,
          },
        },
        root: {
          color: lightColors.textPrimary,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          '&.Mui-disabled': {
            color: lightColors.disabled,
            borderColor: lightColors.grayLight,
          },
        },
        contained: {
          '&.Mui-disabled': {
            backgroundColor: lightColors.grayLight,
            color: '#FFFFFF',
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: lightColors.textSecondary,
          },
        },
        notchedOutline: {
          borderColor: lightColors.grayLight,
        },
        input: {
          color: lightColors.textPrimary,
        },
        inputAdornedEnd: {
          color: lightColors.textSecondary,
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        input: {
          color: lightColors.textPrimary,
        },
        popupIndicator: {
          color: lightColors.textSecondary,
        },
        paper: {
          backgroundColor: lightColors.paper,
          boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
  },
});

const colors = {
  primary: '#bdbdbdff',
  primaryLight: '#0189acff',
  secondary: '#503bb1ff',
  background: '#0E0E0E',
  backgroundLight: '#8F8F8F',
  grayLight: '#5a5a5aff',
  disabled: '#1f1f1fff',
  paper: '#161616ff',
  textPrimary: '#F0F0F0',
  textSecondary: '#959595',
  activeBackground: '#013b49ff',
  hoverBackground: '#006e8aff',
};

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: colors.primary,
      light: colors.primaryLight,
    },
    secondary: {
      main: colors.secondary,
      dark: '#9162c015',
    },
    background: {
      default: colors.background,
      paper: colors.paper,
    },
    text: {
      primary: colors.textPrimary,
      secondary: colors.textSecondary,
      disabled: colors.grayLight,
    },
    info: {
      main: '#52A8FF',
      dark: '#10233d79',
      light: '#10233D',
    },
    warning: {
      main: '#d17724',
      dark: '#d1772415',
    },
    success: {
      main: '#449d5d',
      dark: '#449d5d15',
    },
    error: {
      main: '#991919ff',
      dark: '#5c131391',
    },
    divider: colors.grayLight,
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  components: {
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        size: 'small',
      },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.grayLight,
              borderWidth: '1px',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.grayLight,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.grayLight,
              borderWidth: '2px',
            },
          },
        },
      },
    },
    MuiInput: {
      styleOverrides: {
        underline: {
          '&:before': {
            borderColor: colors.textSecondary,
          },
          '&:hover:not(.Mui-disabled):before': {
            borderColor: colors.textPrimary,
          },
        },
        root: {
          borderColor: colors.grayLight,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          '&.Mui-disabled': {
            color: colors.disabled,
            borderColor: colors.disabled,
          },
        },
        contained: {
          '&.Mui-disabled': {
            borderColor: colors.disabled,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        notchedOutline: {
          borderColor: colors.grayLight,
          color: colors.textSecondary,
        },
        inputAdornedEnd: {
          color: colors.textSecondary,
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        input: {
          color: colors.textPrimary,
        },
        popupIndicator: {
          color: colors.textSecondary,
        },
      },
    },
  },
});
