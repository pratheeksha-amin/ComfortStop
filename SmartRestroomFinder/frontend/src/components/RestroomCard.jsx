import React from 'react';
import {
  Card, CardContent, Typography, Box, Chip, Rating, Button, Divider, IconButton, Tooltip,
} from '@mui/material';
import WheelchairPickupIcon from '@mui/icons-material/WheelchairPickup';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import MoneyOffIcon from '@mui/icons-material/MoneyOff';
import SoapIcon from '@mui/icons-material/Soap';
import CloseIcon from '@mui/icons-material/Close';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

const typeColors = {
  Public: 'primary', Mall: 'secondary', Restaurant: 'success',
  'Gas Station': 'warning', Hotel: 'info', Hospital: 'error',
  Airport: 'default', Other: 'default',
};

const RestroomCard = ({ restroom, onClose, onFeedback, onNotes, onMarkHygiene }) => {
  if (!restroom) return null;

  const { name, type, accessibility, filters, cleanliness, notes, hygieneKitNeeded } = restroom;

  return (
    <Card elevation={4} sx={{ borderRadius: 3, minWidth: 300, maxWidth: 360 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box flex={1}>
            <Typography variant="h6" fontWeight={700} gutterBottom>{name}</Typography>
            <Chip label={type} color={typeColors[type] || 'default'} size="small" sx={{ mb: 1 }} />
          </Box>
          <IconButton size="small" onClick={onClose}><CloseIcon /></IconButton>
        </Box>

        {restroom.location?.address && (
          <Typography variant="caption" color="text.secondary" display="block" mb={1}>
            📍 {restroom.location.address}
          </Typography>
        )}

        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <Rating value={cleanliness?.averageRating || 0} precision={0.1} readOnly size="small" />
          <Typography variant="caption" color="text.secondary">
            {cleanliness?.averageRating?.toFixed(1) || '0'} ({cleanliness?.totalRatings || 0} reviews)
          </Typography>
        </Box>

        <Divider sx={{ my: 1 }} />

        <Box display="flex" flexWrap="wrap" gap={0.5} mb={1}>
          {accessibility?.wheelchair && (
            <Tooltip title="Wheelchair Accessible"><Chip icon={<WheelchairPickupIcon />} label="Accessible" size="small" color="success" variant="outlined" /></Tooltip>
          )}
          {accessibility?.babyCare && (
            <Tooltip title="Baby Care"><Chip icon={<ChildCareIcon />} label="Baby Care" size="small" color="info" variant="outlined" /></Tooltip>
          )}
          {filters?.isPaid ? (
            <Chip icon={<AttachMoneyIcon />} label={`Paid ₹${filters.price || ''}`} size="small" color="warning" variant="outlined" />
          ) : (
            <Chip icon={<MoneyOffIcon />} label="Free" size="small" color="success" variant="outlined" />
          )}
          {filters?.hasSoap && (
            <Chip icon={<SoapIcon />} label="Has Soap" size="small" color="primary" variant="outlined" />
          )}
          {accessibility?.gender && accessibility.gender !== 'All' && (
            <Chip label={`Gender: ${accessibility.gender}`} size="small" variant="outlined" />
          )}
        </Box>

        {hygieneKitNeeded && (
          <Box bgcolor="warning.light" borderRadius={2} p={1} mb={1} display="flex" alignItems="center" gap={1}>
            <WarningAmberIcon color="warning" fontSize="small" />
            <Typography variant="caption" color="warning.dark" fontWeight={600}>
              Hygiene Kit Needed! No soap/tissue available.
            </Typography>
          </Box>
        )}

        {notes && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontStyle: 'italic' }}>
            💬 "{notes}"
          </Typography>
        )}

        <Box display="flex" gap={1} mt={1} flexWrap="wrap">
          <Button size="small" variant="contained" onClick={onFeedback}>Rate & Review</Button>
          <Button size="small" variant="outlined" onClick={onNotes}>Traveler Notes</Button>
          <Button size="small" variant="outlined" color="warning" onClick={() => onMarkHygiene(restroom._id)}>
            No Soap/Tissue
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default RestroomCard;
