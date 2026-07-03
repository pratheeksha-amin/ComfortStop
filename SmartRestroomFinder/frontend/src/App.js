import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import MapIcon from '@mui/icons-material/Map';
import NoteIcon from '@mui/icons-material/Note';
import PersonIcon from '@mui/icons-material/Person';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Notes from './pages/Notes';
import Auth from './pages/Auth';

const theme = createTheme({
  palette: {
    primary: { main: '#1565C0', dark: '#0D47A1', light: '#1976D2' },
    secondary: { main: '#6A1B9A' },
    background: { default: '#F5F7FA' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif',
  },
  shape: { borderRadius: 12 },
});

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const pathMap = ['/', '/notes', '/auth'];
  const current = pathMap.indexOf(location.pathname);

  return (
    <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1200 }} elevation={4}>
      <BottomNavigation value={current >= 0 ? current : 0} onChange={(_, val) => navigate(pathMap[val])} showLabels>
        <BottomNavigationAction label="Map" icon={<MapIcon />} />
        <BottomNavigationAction label="Notes" icon={<NoteIcon />} />
        <BottomNavigationAction label={user ? user.name.split(' ')[0] : 'Login'} icon={<PersonIcon />} />
      </BottomNavigation>
    </Paper>
  );
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/auth" element={<Auth />} />
          </Routes>
          <BottomNav />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
