import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1E5F5A', contrastText: '#FFFFFF' },
    secondary: { main: '#E8A33D' },
    error: { main: '#C4453B' },
    warning: { main: '#E8A33D' },
    success: { main: '#3E8E5A' },
    background: { default: '#F7F5F0', paper: '#FFFFFF' }
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", Roboto, sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 }
  },
  components: {
    MuiButton: {
      styleOverrides: { root: { borderRadius: 8 } }
    },
    MuiCard: {
      styleOverrides: { root: { boxShadow: '0 2px 10px rgba(0,0,0,0.06)' } }
    }
  }
});

export default theme;
