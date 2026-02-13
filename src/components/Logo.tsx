import Box from '@mui/material/Box';
import { Link } from 'react-router-dom';
import Typography from '@mui/material/Typography';
import { RialexLogo, RialexMiniLogo } from './Svgs';
import { useTheme } from '@mui/material';

function Logo({ open }: { readonly open: boolean }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: `${open ? 'end' : 'center'}`,
        justifyContent: `${open ? 'start' : 'center'}`,
        paddingRight: '8px',
      }}
    >
      {open ? (
        <>
          <Link to={'/dashboard'} style={{ textDecoration: 'none' }}>
            <Box>
              <RialexLogo />
            </Box>
          </Link>
          <Typography
            marginBottom={0.2}
            component="h1"
            fontSize={'16px'}
            fontWeight={600}
            color={theme.palette.text.primary}
          >
            Interfaz de Remesas
          </Typography>
        </>
      ) : (
        <Link to={'/dashboard'} style={{ textDecoration: 'none', marginBottom: '2px' }}>
          <RialexMiniLogo />
        </Link>
      )}
    </Box>
  );
}

export default Logo;
