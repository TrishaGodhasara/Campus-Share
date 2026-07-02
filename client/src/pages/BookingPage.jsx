import React, { useState } from 'react';
import {
  Container, Typography, TextField, Button, Stack, MenuItem, Alert, Box, Chip
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { createEquipment } from '../redux/slices/equipmentSlice';

const CATEGORIES = ['electronics', 'sports', 'tools', 'books', 'musical', 'camera', 'other'];

export default function BookingPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', category: '', description: '', location: '',
    maxDays: 7, depositRequired: 0
  });
  const [photoInput, setPhotoInput] = useState('');
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const addPhoto = () => {
    if (photoInput.trim()) {
      setPhotos((p) => [...p, photoInput.trim()]);
      setPhotoInput('');
    }
  };

  const handleSubmit = async () => {
    if (!form.name || !form.category || !form.description) {
      setError('Name, category, and description are required.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const result = await dispatch(createEquipment({
        name: form.name,
        category: form.category,
        description: form.description,
        location: form.location,
        photos,
        borrowingRules: {
          maxDays: Number(form.maxDays) || 7,
          depositRequired: Number(form.depositRequired) || 0
        }
      })).unwrap();
      navigate(`/equipment/${result._id}`);
    } catch (err) {
      setError(err.message || 'Failed to list equipment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>List New Equipment</Typography>
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Name" value={form.name} onChange={update('name')} fullWidth />
        <TextField select label="Category" value={form.category} onChange={update('category')} fullWidth>
          {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
        <TextField label="Description" multiline rows={4} value={form.description} onChange={update('description')} fullWidth />
        <TextField label="Pickup Location" value={form.location} onChange={update('location')} fullWidth />
        <Stack direction="row" spacing={2}>
          <TextField label="Max Borrow Days" type="number" value={form.maxDays} onChange={update('maxDays')} fullWidth />
          <TextField label="Deposit (₹)" type="number" value={form.depositRequired} onChange={update('depositRequired')} fullWidth />
        </Stack>
        <Box>
          <Stack direction="row" spacing={1}>
            <TextField label="Photo URL" size="small" fullWidth value={photoInput} onChange={(e) => setPhotoInput(e.target.value)} />
            <Button onClick={addPhoto}>Add</Button>
          </Stack>
          <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
            {photos.map((url, i) => (
              <Chip key={i} label={`Photo ${i + 1}`} onDelete={() => setPhotos((p) => p.filter((_, idx) => idx !== i))} />
            ))}
          </Stack>
        </Box>
        <Button variant="contained" size="large" onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Listing…' : 'List Equipment'}
        </Button>
      </Stack>
    </Container>
  );
}
