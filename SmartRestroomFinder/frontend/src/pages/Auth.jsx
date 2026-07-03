import React, { useState } from 'react';
import {
  Box, Container, Typography, TextField, Button, AppBar, Toolbar,
  Tabs, Tab, Alert, CircularProgress, Paper,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Auth = () => {
  const [tab, setTab] = useState(0);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (key, value) => setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = async () => {
    setLoading(true); setError('');
    try {
      if (tab === 0) {
        await login({ email: form.email, password: form.password });
      } else {
        if (!form.name) { setError('Name is required'); setLoading(false); return; }
        await register(form);
      }
      navigate('/');
    } catch (e) {
      setError(e.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <AppBar position="static" sx={{ background: 'linear-gradient(135deg, #1565C0 0%, #0D47A1 100%)' }}>
        <Toolbar><Typography variant="h6" fontWeight={700}>🚽 Smart Restroom Finder</Typography></Toolbar>
      </AppBar>
      <Container maxWidth="xs" sx={{ py: 6 }}>
        <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h5" fontWeight={700} textAlign="center" gutterBottom>
            {tab === 0 ? 'Welcome Back' : 'Create Account'}
          </Typography>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} centered sx={{ mb: 3 }}>
            <Tab label="Login" />
            <Tab label="Register" />
          </Tabs>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {tab === 1 && (
            <TextField fullWidth label="Name" value={form.name} onChange={(e) => handleChange('name', e.target.value)} sx={{ mb: 2 }} />
          )}
          <TextField fullWidth label="Email" type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} sx={{ mb: 2 }} />
          <TextField fullWidth label="Password" type="password" value={form.password} onChange={(e) => handleChange('password', e.target.value)} sx={{ mb: 3 }} />
          <Button fullWidth variant="contained" size="large" onClick={handleSubmit} disabled={loading} sx={{ borderRadius: 2 }}>
            {loading ? <CircularProgress size={24} /> : tab === 0 ? 'Login' : 'Register'}
          </Button>
        </Paper>
      </Container>
    </Box>
  );
};

export default Auth;
