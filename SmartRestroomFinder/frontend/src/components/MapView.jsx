import React, { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Box, Fab, Tooltip, Alert, Snackbar } from '@mui/material';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import AddIcon from '@mui/icons-material/Add';
import { fetchRestrooms, fetchHygieneKits, markHygieneNeeded, saveToIndexedDB, getFromIndexedDB } from '../utils/api';
import RestroomCard from './RestroomCard';
import HygieneKitCard from './HygieneKitCard';
import FilterPanel from './FilterPanel';
import Feedback from './Feedback';
import AddRestroomForm from './AddRestroomForm';

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom icons
const restroomIcon = L.divIcon({
  className: '',
  html: `<div style="background:#1565C0;width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;">
    <span style="transform:rotate(45deg);font-size:14px;">🚽</span></div>`,
  iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -32],
});

const hygieneIcon = L.divIcon({
  className: '',
  html: `<div style="background:#6A1B9A;width:28px;height:28px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;font-size:14px;">💊</div>`,
  iconSize: [28, 28], iconAnchor: [14, 14],
});

const userIcon = L.divIcon({
  className: '',
  html: `<div style="background:#E53935;width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.4);animation:pulse 2s infinite;"></div>
  <style>@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.3)}}</style>`,
  iconSize: [20, 20], iconAnchor: [10, 10],
});

const DEFAULT_LOCATION = { lat: 12.9716, lng: 77.5946 }; // Bengaluru

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.setView([center.lat, center.lng], 15); }, [center, map]);
  return null;
}

const defaultFilters = { gender: 'All', wheelchair: false, babyCare: false, isPaid: '', hasSoap: false };

const MapView = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [mapCenter, setMapCenter] = useState(DEFAULT_LOCATION);
  const [restrooms, setRestrooms] = useState([]);
  const [hygieneKits, setHygieneKits] = useState([]);
  const [selectedRestroom, setSelectedRestroom] = useState(null);
  const [selectedKit, setSelectedKit] = useState(null);
  const [filters, setFilters] = useState(defaultFilters);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMode, setFeedbackMode] = useState('feedback');
  const [showAddForm, setShowAddForm] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [snack, setSnack] = useState('');

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => { setIsOffline(false); setSnack('Back online! Syncing data...'); loadNearby(userLocation || DEFAULT_LOCATION); };
    const handleOffline = () => { setIsOffline(true); setSnack('You\'re offline. Showing cached data.'); loadCachedData(); };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => { window.removeEventListener('online', handleOnline); window.removeEventListener('offline', handleOffline); };
  }, [userLocation]);

  const loadCachedData = async () => {
    const cached = await getFromIndexedDB('restrooms').catch(() => null);
    if (cached) { setRestrooms(cached); setSnack('Showing cached restrooms.'); }
    const cachedKits = await getFromIndexedDB('hygieneKits').catch(() => null);
    if (cachedKits) setHygieneKits(cachedKits);
  };

  const loadNearby = useCallback(async (loc, activeFilters = filters) => {
    try {
      const filterParams = {};
      if (activeFilters.wheelchair) filterParams.wheelchair = true;
      if (activeFilters.babyCare) filterParams.babyCare = true;
      if (activeFilters.gender && activeFilters.gender !== 'All') filterParams.gender = activeFilters.gender;
      if (activeFilters.isPaid === 'false') filterParams.isPaid = 'false';
      if (activeFilters.hasSoap) filterParams.hasSoap = true;

      const [rRes, kRes] = await Promise.all([
        fetchRestrooms({ lat: loc.lat, lng: loc.lng, radius: 5000, filters: filterParams }),
        fetchHygieneKits({ lat: loc.lat, lng: loc.lng, radius: 3000 }),
      ]);

      const rData = rRes.data || [];
      const kData = kRes.data || [];
      setRestrooms(rData);
      setHygieneKits(kData);
      await saveToIndexedDB('restrooms', rData).catch(() => {});
      await saveToIndexedDB('hygieneKits', kData).catch(() => {});
    } catch (e) {
      loadCachedData();
    }
  }, [filters]);

  // Geolocation
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        setMapCenter(loc);
        loadNearby(loc);
      },
      () => { loadNearby(DEFAULT_LOCATION); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  const handleMarkHygiene = async (id) => {
    try {
      await markHygieneNeeded(id, true);
      setRestrooms((prev) => prev.map((r) => r._id === id ? { ...r, hygieneKitNeeded: true } : r));
      setSnack('Marked as needing hygiene kit. Nearest sources shown.');
    } catch (e) {
      setSnack('Failed to update. Try again.');
    }
  };

  const handleApplyFilters = (f) => {
    setFilters(f);
    if (userLocation) loadNearby(userLocation, f);
  };

  const handleRestroomAdded = (newRestroom) => {
    setRestrooms((prev) => [...prev, newRestroom]);
    setSnack('Restroom added successfully!');
  };

  return (
    <Box sx={{ position: 'relative', height: 'calc(100vh - 64px)', width: '100%' }}>
      {isOffline && (
        <Alert severity="warning" sx={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 1001, borderRadius: 2 }}>
          📵 Offline Mode — Showing cached data
        </Alert>
      )}

      <FilterPanel
        filters={filters}
        onChange={setFilters}
        onApply={handleApplyFilters}
        onReset={() => { setFilters(defaultFilters); if (userLocation) loadNearby(userLocation, defaultFilters); }}
      />

      <MapContainer center={[mapCenter.lat, mapCenter.lng]} zoom={14} style={{ height: '100%', width: '100%' }}>
        <RecenterMap center={mapCenter} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {userLocation && (
          <>
            <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
              <Popup>📍 You are here</Popup>
            </Marker>
            <Circle center={[userLocation.lat, userLocation.lng]} radius={100} pathOptions={{ color: '#E53935', fillOpacity: 0.1 }} />
          </>
        )}

        {restrooms.map((r) => {
          const [lng, lat] = r.location.coordinates;
          return (
            <Marker key={r._id} position={[lat, lng]} icon={restroomIcon}
              eventHandlers={{ click: () => { setSelectedRestroom(r); setSelectedKit(null); } }}>
              <Popup minWidth={100}><strong>{r.name}</strong><br />{r.type}</Popup>
            </Marker>
          );
        })}

        {hygieneKits.map((k) => {
          const [lng, lat] = k.location.coordinates;
          return (
            <Marker key={k._id} position={[lat, lng]} icon={hygieneIcon}
              eventHandlers={{ click: () => { setSelectedKit(k); setSelectedRestroom(null); } }}>
              <Popup>{k.name} — {k.type}</Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Side cards */}
      {selectedRestroom && (
        <Box sx={{ position: 'absolute', bottom: 90, left: 16, zIndex: 1000 }}>
          <RestroomCard
            restroom={selectedRestroom}
            onClose={() => setSelectedRestroom(null)}
            onFeedback={() => { setFeedbackMode('feedback'); setShowFeedback(true); }}
            onNotes={() => { setFeedbackMode('notes'); setShowFeedback(true); }}
            onMarkHygiene={handleMarkHygiene}
          />
        </Box>
      )}

      {selectedKit && (
        <Box sx={{ position: 'absolute', bottom: 90, left: 16, zIndex: 1000 }}>
          <HygieneKitCard kit={selectedKit} onClose={() => setSelectedKit(null)} />
        </Box>
      )}

      {/* FABs */}
      <Box sx={{ position: 'absolute', bottom: 24, right: 16, zIndex: 1000, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Tooltip title="Add Restroom" placement="left">
          <Fab color="primary" size="medium" onClick={() => setShowAddForm(true)}>
            <AddIcon />
          </Fab>
        </Tooltip>
        <Tooltip title="My Location" placement="left">
          <Fab color="secondary" size="medium" onClick={() => {
            navigator.geolocation.getCurrentPosition((pos) => {
              const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
              setUserLocation(loc);
              setMapCenter(loc);
              loadNearby(loc);
            });
          }}>
            <MyLocationIcon />
          </Fab>
        </Tooltip>
      </Box>

      {/* Legend */}
      <Box sx={{ position: 'absolute', bottom: 24, left: 16, zIndex: 1000, bgcolor: 'background.paper', p: 1.5, borderRadius: 2, boxShadow: 2 }}>
        <Box display="flex" alignItems="center" gap={1} mb={0.5}>
          <span>🚽</span><span style={{ fontSize: 12 }}>Restroom ({restrooms.length})</span>
        </Box>
        <Box display="flex" alignItems="center" gap={1} mb={0.5}>
          <span>💊</span><span style={{ fontSize: 12 }}>Hygiene Kit ({hygieneKits.length})</span>
        </Box>
        <Box display="flex" alignItems="center" gap={1}>
          <span style={{ fontSize: 10 }}>🔴</span><span style={{ fontSize: 12 }}>You</span>
        </Box>
      </Box>

      {/* Dialogs */}
      <Feedback
        open={showFeedback}
        onClose={() => setShowFeedback(false)}
        restroom={selectedRestroom}
        mode={feedbackMode}
      />
      <AddRestroomForm
        open={showAddForm}
        onClose={() => setShowAddForm(false)}
        userLocation={userLocation}
        onAdded={handleRestroomAdded}
      />

      <Snackbar open={!!snack} autoHideDuration={4000} onClose={() => setSnack('')}
        message={snack} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
    </Box>
  );
};

export default MapView;
