import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Select, MenuItem, FormControl,
  InputLabel, FormControlLabel, Switch, Box, Typography,
  Grid, Alert, CircularProgress,
} from '@mui/material';
import { addRestroom } from '../utils/api';

const RESTROOM_TYPES = ['Public', 'Mall', 'Restaurant', 'Gas Station', 'Hotel', 'Hospital', 'Airport', 'Other'];
const GENDERS = ['All', 'Male', 'Female', 'Unisex'];

const defaultForm = {
  name: '', lat: '', lng: '', address: '', type: 'Public',
  gender: 'All', wheelchair: false, babyCare: false,
  isPaid: false, price: '', hasSoap: true, hasTissue: true,
  hasHandDryer: false, isOpen24Hours: false, requiresKey: false, notes: '',
};

const AddRestroomForm = ({ open, onClose, userLocation, onAdded }) => {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const useMyLocation = () => {
    if (userLocation) {
      setForm((prev) => ({ ...prev, lat: userLocation.lat.toFixed(6), lng: userLocation.lng.toFixed(6) }));
    }
  };

  const handleSubmit = async () => {
    if (!form.name || !form.lat || !form.lng) {
      setError('Name, Latitude, and Longitude are required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = {
        name: form.name,
        lat: parseFloat(form.lat),
        lng: parseFloat(form.lng),
        address: form.address,
        type: form.type,
        accessibility: { wheelchair: form.wheelchair, babyCare: form.babyCare, gender: form.gender },
        filters: {
          isPaid: form.isPaid, price: parseFloat(form.price) || 0,
          hasSoap: form.hasSoap, hasTissue: form.hasTissue,
          hasHandDryer: form.hasHandDryer, isOpen24Hours: form.isOpen24Hours,
          requiresKey: form.requiresKey,
        },
        notes: form.notes,
      };
      const res = await addRestroom(payload);
      onAdded(res.data);
      setForm(defaultForm);
      onClose();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to add restroom');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle fontWeight={700}>🚽 Add New Restroom</DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField fullWidth label="Restroom Name *" value={form.name} onChange={(e) => handleChange('name', e.target.value)} />
          </Grid>
          <Grid item xs={5}>
            <TextField fullWidth label="Latitude *" value={form.lat} onChange={(e) => handleChange('lat', e.target.value)} />
          </Grid>
          <Grid item xs={5}>
            <TextField fullWidth label="Longitude *" value={form.lng} onChange={(e) => handleChange('lng', e.target.value)} />
          </Grid>
          <Grid item xs={2}>
            <Button variant="outlined" fullWidth onClick={useMyLocation} sx={{ height: '100%', fontSize: 10 }}>My Loc</Button>
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Address" value={form.address} onChange={(e) => handleChange('address', e.target.value)} />
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select value={form.type} label="Type" onChange={(e) => handleChange('type', e.target.value)}>
                {RESTROOM_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel>Gender</InputLabel>
              <Select value={form.gender} label="Gender" onChange={(e) => handleChange('gender', e.target.value)}>
                {GENDERS.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>Accessibility</Typography>
            <FormControlLabel control={<Switch checked={form.wheelchair} onChange={(e) => handleChange('wheelchair', e.target.checked)} />} label="♿ Wheelchair" />
            <FormControlLabel control={<Switch checked={form.babyCare} onChange={(e) => handleChange('babyCare', e.target.checked)} />} label="👶 Baby Care" />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>Features</Typography>
            <FormControlLabel control={<Switch checked={form.hasSoap} onChange={(e) => handleChange('hasSoap', e.target.checked)} />} label="🧼 Has Soap" />
            <FormControlLabel control={<Switch checked={form.hasTissue} onChange={(e) => handleChange('hasTissue', e.target.checked)} />} label="🧻 Has Tissue" />
            <FormControlLabel control={<Switch checked={form.hasHandDryer} onChange={(e) => handleChange('hasHandDryer', e.target.checked)} />} label="💨 Hand Dryer" />
            <FormControlLabel control={<Switch checked={form.isOpen24Hours} onChange={(e) => handleChange('isOpen24Hours', e.target.checked)} />} label="🕐 Open 24hrs" />
            <FormControlLabel control={<Switch checked={form.requiresKey} onChange={(e) => handleChange('requiresKey', e.target.checked)} />} label="🔑 Requires Key" />
            <FormControlLabel control={<Switch checked={form.isPaid} onChange={(e) => handleChange('isPaid', e.target.checked)} />} label="💰 Paid" />
            {form.isPaid && (
              <TextField size="small" label="Price (₹)" value={form.price} onChange={(e) => handleChange('price', e.target.value)} sx={{ ml: 2, width: 100 }} />
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField fullWidth multiline rows={2} label="Notes (optional)" value={form.notes} onChange={(e) => handleChange('notes', e.target.value)} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={loading}>
          {loading ? <CircularProgress size={20} /> : 'Add Restroom'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddRestroomForm;
