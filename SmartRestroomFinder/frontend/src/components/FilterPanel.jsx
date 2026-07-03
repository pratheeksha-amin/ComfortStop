import React, { useState } from 'react';
import {
  Box, Paper, Typography, FormControlLabel, Switch, Select, MenuItem, FormControl,
  InputLabel, Button, Chip, Collapse, IconButton,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import CloseIcon from '@mui/icons-material/Close';

const FilterPanel = ({ filters, onChange, onApply, onReset }) => {
  const [open, setOpen] = useState(false);

  const handleChange = (key, value) => onChange({ ...filters, [key]: value });

  const activeCount = Object.values(filters).filter((v) => v && v !== 'All' && v !== false).length;

  return (
    <Box sx={{ position: 'absolute', top: 80, right: 16, zIndex: 1000 }}>
      <Button
        variant="contained"
        startIcon={<FilterListIcon />}
        onClick={() => setOpen(!open)}
        sx={{ mb: 1, borderRadius: 3, boxShadow: 3 }}
      >
        Filters {activeCount > 0 && <Chip label={activeCount} size="small" sx={{ ml: 1, bgcolor: 'warning.main', color: 'white', height: 20 }} />}
      </Button>

      <Collapse in={open}>
        <Paper elevation={4} sx={{ p: 2, borderRadius: 3, minWidth: 260, maxWidth: 300 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="subtitle1" fontWeight={600}>Filter Restrooms</Typography>
            <IconButton size="small" onClick={() => setOpen(false)}><CloseIcon /></IconButton>
          </Box>

          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>Gender</InputLabel>
            <Select value={filters.gender || 'All'} label="Gender" onChange={(e) => handleChange('gender', e.target.value)}>
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
              <MenuItem value="Unisex">Unisex</MenuItem>
            </Select>
          </FormControl>

          <FormControlLabel
            control={<Switch checked={!!filters.wheelchair} onChange={(e) => handleChange('wheelchair', e.target.checked)} />}
            label="♿ Wheelchair Accessible"
          />
          <FormControlLabel
            control={<Switch checked={!!filters.babyCare} onChange={(e) => handleChange('babyCare', e.target.checked)} />}
            label="👶 Baby Care"
          />
          <FormControlLabel
            control={<Switch checked={filters.isPaid === 'false'} onChange={(e) => handleChange('isPaid', e.target.checked ? 'false' : '')} />}
            label="🆓 Free Only"
          />
          <FormControlLabel
            control={<Switch checked={!!filters.hasSoap} onChange={(e) => handleChange('hasSoap', e.target.checked)} />}
            label="🧼 Has Soap"
          />

          <Box display="flex" gap={1} mt={2}>
            <Button variant="contained" size="small" fullWidth onClick={() => { onApply(filters); setOpen(false); }}>
              Apply
            </Button>
            <Button variant="outlined" size="small" fullWidth onClick={() => { onReset(); setOpen(false); }}>
              Reset
            </Button>
          </Box>
        </Paper>
      </Collapse>
    </Box>
  );
};

export default FilterPanel;
