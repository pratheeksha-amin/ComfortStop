import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Rating, TextField, Box, Typography, Chip, Divider, Avatar,
  CircularProgress, Alert,
} from '@mui/material';
import { fetchFeedback, addFeedback, fetchNotes, addNote } from '../utils/api';

const TAGS = ['Clean', 'Dirty', 'Well-stocked', 'No soap', 'No tissue', 'Accessible', 'Safe', 'Crowded'];

const Feedback = ({ open, onClose, restroom, mode = 'feedback' }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [noteText, setNoteText] = useState('');
  const [feedbackList, setFeedbackList] = useState([]);
  const [notesList, setNotesList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (open && restroom) {
      setLoading(true);
      const fetch = mode === 'feedback'
        ? fetchFeedback(restroom._id).then((r) => setFeedbackList(r.data))
        : fetchNotes(restroom._id).then((r) => setNotesList(r.data));
      fetch.catch(() => {}).finally(() => setLoading(false));
    }
  }, [open, restroom, mode]);

  const handleTagToggle = (tag) => {
    setSelectedTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      if (mode === 'feedback') {
        if (!rating) { setError('Please select a rating'); setSubmitting(false); return; }
        const res = await addFeedback({ restroomId: restroom._id, rating, comment, tags: selectedTags });
        setFeedbackList((prev) => [res.data, ...prev]);
        setRating(0); setComment(''); setSelectedTags([]);
        setSuccess('Review submitted!');
      } else {
        if (!noteText.trim()) { setError('Please write a note'); setSubmitting(false); return; }
        const res = await addNote({ restroomId: restroom._id, note: noteText });
        setNotesList((prev) => [res.data, ...prev]);
        setNoteText('');
        setSuccess('Note added!');
      }
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle fontWeight={700}>
        {mode === 'feedback' ? '⭐ Rate & Review' : '📝 Traveler Notes'}: {restroom?.name}
      </DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        {mode === 'feedback' ? (
          <>
            <Box mb={2}>
              <Typography variant="subtitle2" gutterBottom>Your Rating</Typography>
              <Rating value={rating} onChange={(_, v) => setRating(v)} size="large" />
            </Box>
            <Box mb={2}>
              <Typography variant="subtitle2" gutterBottom>Tags</Typography>
              <Box display="flex" flexWrap="wrap" gap={0.5}>
                {TAGS.map((tag) => (
                  <Chip key={tag} label={tag} size="small" clickable
                    color={selectedTags.includes(tag) ? 'primary' : 'default'}
                    onClick={() => handleTagToggle(tag)} />
                ))}
              </Box>
            </Box>
            <TextField fullWidth multiline rows={3} label="Comment (optional)"
              value={comment} onChange={(e) => setComment(e.target.value)} variant="outlined" />
          </>
        ) : (
          <TextField fullWidth multiline rows={3} label="Share a tip for other travelers"
            value={noteText} onChange={(e) => setNoteText(e.target.value)} variant="outlined" />
        )}

        <Divider sx={{ my: 2 }} />

        <Typography variant="subtitle2" gutterBottom>
          {mode === 'feedback' ? `Reviews (${feedbackList.length})` : `Notes (${notesList.length})`}
        </Typography>

        {loading ? <CircularProgress size={20} /> : (
          <Box maxHeight={200} overflow="auto">
            {(mode === 'feedback' ? feedbackList : notesList).map((item) => (
              <Box key={item._id} display="flex" gap={1} mb={1.5}>
                <Avatar sx={{ width: 32, height: 32, fontSize: 14, bgcolor: 'primary.main' }}>
                  {(item.userName || 'A')[0].toUpperCase()}
                </Avatar>
                <Box flex={1}>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="caption" fontWeight={600}>{item.userName || 'Anonymous'}</Typography>
                    {item.rating && <Rating value={item.rating} readOnly size="small" />}
                  </Box>
                  <Typography variant="body2">{item.comment || item.note}</Typography>
                  {item.tags?.length > 0 && (
                    <Box display="flex" gap={0.5} mt={0.5}>
                      {item.tags.map((t) => <Chip key={t} label={t} size="small" variant="outlined" />)}
                    </Box>
                  )}
                </Box>
              </Box>
            ))}
            {(mode === 'feedback' ? feedbackList : notesList).length === 0 && (
              <Typography variant="body2" color="text.secondary">No {mode === 'feedback' ? 'reviews' : 'notes'} yet. Be the first!</Typography>
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={submitting}>
          {submitting ? <CircularProgress size={20} /> : 'Submit'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default Feedback;
