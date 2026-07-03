import React from 'react';
import { Card, CardContent, Typography, Box, Chip, IconButton, Divider } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy';
import StorefrontIcon from '@mui/icons-material/Storefront';
import SmartphoneIcon from '@mui/icons-material/Smartphone';

const typeIcon = {
  Pharmacy: <LocalPharmacyIcon color="error" />,
  'Vending Machine': <SmartphoneIcon color="secondary" />,
  'Convenience Store': <StorefrontIcon color="primary" />,
  Supermarket: <StorefrontIcon color="success" />,
  'Medical Shop': <LocalPharmacyIcon color="warning" />,
};

const HygieneKitCard = ({ kit, onClose }) => {
  if (!kit) return null;

  const { name, type, itemsAvailable, openingHours, contact, location } = kit;

  const items = Object.entries(itemsAvailable || {})
    .filter(([k, v]) => v === true)
    .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, ' $1'));

  return (
    <Card elevation={4} sx={{ borderRadius: 3, minWidth: 280, maxWidth: 340, border: '2px solid', borderColor: 'secondary.light' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box display="flex" alignItems="center" gap={1} flex={1}>
            {typeIcon[type] || <StorefrontIcon />}
            <Typography variant="h6" fontWeight={700}>{name}</Typography>
          </Box>
          <IconButton size="small" onClick={onClose}><CloseIcon /></IconButton>
        </Box>

        <Chip label={type} color="secondary" size="small" sx={{ mb: 1 }} />

        {location?.address && (
          <Typography variant="caption" color="text.secondary" display="block" mb={1}>
            📍 {location.address}
          </Typography>
        )}

        <Divider sx={{ my: 1 }} />

        {items.length > 0 && (
          <Box mb={1}>
            <Typography variant="caption" fontWeight={600} color="text.secondary" display="block" mb={0.5}>
              Available Items:
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={0.5}>
              {items.map((item) => (
                <Chip key={item} label={item} size="small" color="success" variant="outlined" />
              ))}
            </Box>
          </Box>
        )}

        {openingHours && (
          <Typography variant="caption" display="block" color="text.secondary">
            🕐 {openingHours}
          </Typography>
        )}
        {contact && (
          <Typography variant="caption" display="block" color="text.secondary">
            📞 {contact}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default HygieneKitCard;
