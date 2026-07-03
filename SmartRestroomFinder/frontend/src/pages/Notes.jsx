import React, { useState } from 'react';
import {
  Box, Typography, Container, TextField, Button, Card, CardContent,
  Avatar, AppBar, Toolbar, Divider, Alert, CircularProgress,
} from '@mui/material';
import { fetchNotes, addNote } from '../utils/api';

const Notes = () => {
  const [restroomId, setRestroomId] = useState('');
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadNotes = async () => {
    if (!restroomId.trim()) { setError('Enter a Restroom ID'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetchNotes(restroomId);
      setNotes(res.data);
    } catch {
      setError('Failed to load notes. Check the Restroom ID.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!restroomId || !noteText.trim()) { setError('Restroom ID and note are required'); return; }
    setLoading(true);
    try {
      const res = await addNote({ restroomId, note: noteText });
      setNotes((prev) => [res.data, ...prev]);
      setNoteText('');
      setSuccess('Note added!');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to add note.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <AppBar position="static" sx={{ background: 'linear-gradient(135deg, #1565C0 0%, #0D47A1 100%)' }}>
        <Toolbar><Typography variant="h6" fontWeight={700}>📝 Traveler Notes</Typography></Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ py: 3 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Box display="flex" gap={1} mb={2}>
          <TextField fullWidth size="small" label="Restroom ID" value={restroomId} onChange={(e) => setRestroomId(e.target.value)} />
          <Button variant="outlined" onClick={loadNotes} disabled={loading}>Load</Button>
        </Box>

        <TextField fullWidth multiline rows={3} label="Add a note for travelers" value={noteText}
          onChange={(e) => setNoteText(e.target.value)} sx={{ mb: 1 }} />
        <Button variant="contained" fullWidth onClick={handleSubmit} disabled={loading} sx={{ mb: 3 }}>
          {loading ? <CircularProgress size={20} /> : 'Add Note'}
        </Button>

        <Typography variant="subtitle1" fontWeight={600} gutterBottom>Notes ({notes.length})</Typography>
        <Divider sx={{ mb: 2 }} />

        {notes.length === 0 ? (
          <Typography color="text.secondary" textAlign="center">No notes yet. Load a restroom to see notes.</Typography>
        ) : (
          notes.map((n) => (
            <Card key={n._id} sx={{ mb: 1.5, borderRadius: 2 }}>
              <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Box display="flex" gap={1.5} alignItems="flex-start">
                  <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: 14 }}>
                    {(n.userName || 'T')[0].toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="caption" fontWeight={600}>{n.userName || 'Traveler'}</Typography>
                    <Typography variant="body2">{n.note}</Typography>
                    <Typography variant="caption" color="text.secondary">{new Date(n.createdAt).toLocaleDateString()}</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))
        )}
      </Container>
    </Box>
  );
};

export default Notes;
