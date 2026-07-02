import React, { useState } from 'react';
import { Box, TextField, Button, Stack, Typography, Alert, Chip } from '@mui/material';
import { damageReportAPI } from '../services/api';

export default function DamageReportForm({ bookingId, equipmentId, onSubmitted }) {
  const [description, setDescription] = useState('');
  const [estimatedCost, setEstimatedCost] = useState('');
  const [photoUrls, setPhotoUrls] = useState([]);
  const [photoInput, setPhotoInput] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const addPhoto = () => {
    if (photoInput.trim()) {
      setPhotoUrls((prev) => [...prev, photoInput.trim()]);
      setPhotoInput('');
    }
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      setError('Please describe the damage.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await damageReportAPI.file({
        booking: bookingId,
        equipment: equipmentId,
        description,
        photos: photoUrls,
        estimatedCost: Number(estimatedCost) || 0
      });
      onSubmitted?.(res.data);
    } catch (err) {
      setError(err.message || 'Failed to file report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>File Damage Report</Typography>
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          label="Describe the damage"
          multiline
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <TextField
          label="Estimated repair cost (₹)"
          type="number"
          value={estimatedCost}
          onChange={(e) => setEstimatedCost(e.target.value)}
        />
        <Box>
          <Stack direction="row" spacing={1}>
            <TextField
              label="Photo URL"
              size="small"
              fullWidth
              value={photoInput}
              onChange={(e) => setPhotoInput(e.target.value)}
            />
            <Button onClick={addPhoto}>Add</Button>
          </Stack>
          <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
            {photoUrls.map((url, i) => (
              <Chip key={i} label={`Photo ${i + 1}`} onDelete={() => setPhotoUrls((p) => p.filter((_, idx) => idx !== i))} />
            ))}
          </Stack>
        </Box>
        <Button variant="contained" color="error" onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit Report'}
        </Button>
      </Stack>
    </Box>
  );
}
