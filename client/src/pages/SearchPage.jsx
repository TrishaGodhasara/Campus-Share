import React, { useEffect, useState, useCallback } from 'react';
import { Container, Grid, Typography, MenuItem, TextField, Box, Stack } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { equipmentAPI } from '../services/api';
import EquipmentCard from '../components/EquipmentCard';
import socketService from '../services/socketService';

const CATEGORIES = ['electronics', 'sports', 'tools', 'books', 'musical', 'camera', 'other'];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState([]);
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [availability, setAvailability] = useState('all');
  const [loading, setLoading] = useState(false);

  const query = searchParams.get('q') || '';

  const runSearch = useCallback(async () => {
    setLoading(true);
    try {
      let res;
      if (query) {
        res = await equipmentAPI.search(query);
      } else if (category) {
        res = await equipmentAPI.getByCategory(category);
      } else if (availability === 'available') {
        res = await equipmentAPI.getAvailable();
      } else {
        res = await equipmentAPI.getAll();
      }
      setResults(res.data);
    } finally {
      setLoading(false);
    }
  }, [query, category, availability]);

  useEffect(() => {
    runSearch();
  }, [runSearch]);

  useEffect(() => {
    const unsubscribers = results.map((item) => {
      socketService.joinEquipment(item._id);
      return socketService.onEquipmentUpdated(({ equipmentId, status }) => {
        setResults((prev) => prev.map((r) => (r._id === equipmentId ? { ...r, currentStatus: status } : r)));
      });
    });
    return () => unsubscribers.forEach((unsub) => unsub && unsub());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results.length]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        {query ? `Results for "${query}"` : 'Browse Equipment'}
      </Typography>

      <Stack direction="row" spacing={2} mb={3}>
        <TextField
          select
          label="Category"
          value={category}
          onChange={(e) => { setCategory(e.target.value); setSearchParams({ category: e.target.value }); }}
          sx={{ minWidth: 180 }}
          size="small"
        >
          <MenuItem value="">All Categories</MenuItem>
          {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>

        <TextField
          select
          label="Availability"
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          sx={{ minWidth: 180 }}
          size="small"
        >
          <MenuItem value="all">All</MenuItem>
          <MenuItem value="available">Available Only</MenuItem>
        </TextField>
      </Stack>

      {loading && <Typography>Loading…</Typography>}

      <Grid container spacing={3}>
        {results.map((item) => (
          <Grid item xs={12} sm={6} md={3} key={item._id}>
            <EquipmentCard equipment={item} />
          </Grid>
        ))}
      </Grid>

      {!loading && results.length === 0 && (
        <Box mt={4}><Typography color="text.secondary">No equipment found.</Typography></Box>
      )}
    </Container>
  );
}
