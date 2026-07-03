import React from 'react';
import { Box, Typography, AppBar, Toolbar, IconButton, Badge, Chip } from '@mui/material';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import WifiIcon from '@mui/icons-material/Wifi';
import { useState, useEffect } from 'react';
import MapView from '../components/MapView';

const Home = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" elevation={2} sx={{ background: 'linear-gradient(135deg, #1565C0 0%, #0D47A1 100%)' }}>
        <Toolbar variant="dense">
          <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1, letterSpacing: '-0.5px' }}>
            🚽 Smart Restroom Finder
          </Typography>
          <Chip
            icon={isOnline ? <WifiIcon sx={{ fontSize: 14 }} /> : <WifiOffIcon sx={{ fontSize: 14 }} />}
            label={isOnline ? 'Online' : 'Offline'}
            size="small"
            color={isOnline ? 'success' : 'warning'}
            sx={{ color: 'white', fontWeight: 600 }}
          />
        </Toolbar>
      </AppBar>
      <MapView />
    </Box>
  );
};

export default Home;
