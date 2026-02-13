import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Logo from '../Logo';
import { vi } from 'vitest';

// Mock the Svgs components
vi.mock('../Svgs', () => ({
  RialexLogo: () => <div data-testid="rialex-logo">Rialex Logo</div>,
  RialexMiniLogo: () => <div data-testid="rialex-mini-logo">Rialex Mini Logo</div>,
}));

const theme = createTheme();

const renderWithProviders = (component: React.ReactElement) =>
  render(
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        {component}
      </ThemeProvider>
    </BrowserRouter>
  );

describe('Logo', () => {
  it('renders full logo when open is true', () => {
    renderWithProviders(<Logo open={true} />);

    expect(screen.getByTestId('rialex-logo')).toBeInTheDocument();
    expect(screen.getByText('Interfaz de Remesas')).toBeInTheDocument();
    expect(screen.queryByTestId('rialex-mini-logo')).not.toBeInTheDocument();
  });

  it('renders mini logo when open is false', () => {
    renderWithProviders(<Logo open={false} />);

    expect(screen.getByTestId('rialex-mini-logo')).toBeInTheDocument();
    expect(screen.queryByText('Interfaz de Remesas')).not.toBeInTheDocument();
    expect(screen.queryByTestId('rialex-logo')).not.toBeInTheDocument();
  });
});