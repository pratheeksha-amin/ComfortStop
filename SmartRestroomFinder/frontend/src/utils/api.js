import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || '/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Restrooms ─────────────────────────────────────────────────────────────

export const fetchRestrooms = async ({ lat, lng, radius = 5000, filters = {} }) => {
  const params = { lat, lng, radius, ...filters };
  const { data } = await api.get('/restrooms', { params });
  return data;
};

export const addRestroom = async (restroomData) => {
  const { data } = await api.post('/restrooms', restroomData);
  return data;
};

export const fetchRestroomById = async (id) => {
  const { data } = await api.get(`/restrooms/${id}`);
  return data;
};

export const markHygieneNeeded = async (id, needed) => {
  const { data } = await api.patch(`/restrooms/${id}/hygiene-needed`, { needed });
  return data;
};

// ─── Feedback ──────────────────────────────────────────────────────────────

export const fetchFeedback = async (restroomId) => {
  const { data } = await api.get(`/feedback/${restroomId}`);
  return data;
};

export const addFeedback = async (feedbackData) => {
  const { data } = await api.post('/feedback', feedbackData);
  return data;
};

// ─── Notes ─────────────────────────────────────────────────────────────────

export const fetchNotes = async (restroomId) => {
  const { data } = await api.get(`/notes/${restroomId}`);
  return data;
};

export const addNote = async (noteData) => {
  const { data } = await api.post('/notes', noteData);
  return data;
};

// ─── Hygiene Kits ──────────────────────────────────────────────────────────

export const fetchHygieneKits = async ({ lat, lng, radius = 2000 }) => {
  const { data } = await api.get('/hygienekits', { params: { lat, lng, radius } });
  return data;
};

export const addHygieneKit = async (kitData) => {
  const { data } = await api.post('/hygienekits', kitData);
  return data;
};

// ─── Auth ───────────────────────────────────────────────────────────────────

export const login = async (credentials) => {
  const { data } = await api.post('/auth/login', credentials);
  return data;
};

export const register = async (userData) => {
  const { data } = await api.post('/auth/register', userData);
  return data;
};

export const getMe = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

// ─── IndexedDB Offline Cache ───────────────────────────────────────────────

export const saveToIndexedDB = (key, value) => {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('RestroomCache', 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('cache')) db.createObjectStore('cache');
    };
    req.onsuccess = (e) => {
      const db = e.target.result;
      const tx = db.transaction('cache', 'readwrite');
      tx.objectStore('cache').put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = reject;
    };
    req.onerror = reject;
  });
};

export const getFromIndexedDB = (key) => {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('RestroomCache', 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('cache')) db.createObjectStore('cache');
    };
    req.onsuccess = (e) => {
      const db = e.target.result;
      const tx = db.transaction('cache', 'readonly');
      const getReq = tx.objectStore('cache').get(key);
      getReq.onsuccess = () => resolve(getReq.result);
      getReq.onerror = reject;
    };
    req.onerror = reject;
  });
};

export default api;
