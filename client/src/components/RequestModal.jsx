import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Stack, Typography, Alert
} from '@mui/material';

export default function RequestModal({ open, onClose, equipment, onSubmit }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!startDate || !endDate) {
      setError('Please select both start and end dates.');
      return;
    }
    if (new Date(endDate) <= new Date(startDate)) {
      setError('End date must be after start date.');
      return;
    }
    setError('');
    onSubmit({
      equipment: equipment._id,
      borrowStartDate: startDate,
      borrowEndDate: endDate,
      notes
    });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Request to borrow "{equipment?.name}"</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          {error && <Alert severity="error">{error}</Alert>}
          {equipment?.borrowingRules?.maxDays && (
            <Typography variant="body2" color="text.secondary">
              Max borrow duration: {equipment.borrowingRules.maxDays} days
              {equipment.borrowingRules.depositRequired
                ? ` · Deposit required: ₹${equipment.borrowingRules.depositRequired}`
                : ''}
            </Typography>
          )}
          <TextField
            label="Start Date"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            fullWidth
          />
          <TextField
            label="End Date"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            fullWidth
          />
          <TextField
            label="Notes for owner"
            multiline
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}>Send Request</Button>
      </DialogActions>
    </Dialog>
  );
}
