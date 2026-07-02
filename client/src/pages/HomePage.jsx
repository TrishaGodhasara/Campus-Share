import React, { useEffect, useState } from 'react';
import { Box, Container, Typography, TextField, InputAdornment, Grid, Button, Chip, Stack } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEquipment } from '../redux/slices/equipmentSlice';
import EquipmentCard from '../components/EquipmentCard';

const CATEGORIES = ['electronics', 'sports', 'tools', 'books', 'musical', 'camera', 'other'];

export default function HomePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, status } = useSelector((state) => state.equipment);
  const [query, setQuery] = useState('');

  useEffect(() => {
    dispatch(fetchEquipment());
  }, [dispatch]);

  const handleSearch = () => {
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <Box>
      <Box sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', py: 8 }}>
        <Container maxWidth="md">
          <Typography variant="h3" fontWeight={700} gutterBottom>
            Borrow anything, from anyone on campus.
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, mb: 4 }}>
            Cameras, tools, textbooks, instruments — shared by students, tracked in real time.
          </Typography>
          <TextField
            fullWidth
            placeholder="Search for equipment…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Button variant="contained" onClick={handleSearch}>
                    <SearchIcon />
                  </Button>
                </InputAdornment>
              )
            }}
          />
          <Stack direction="row" spacing={1} mt={2} flexWrap="wrap">
            {CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                label={cat}
                onClick={() => navigate(`/search?category=${cat}`)}
                sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'inherit', mb: 1 }}
              />
            ))}
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Typography variant="h5" gutterBottom fontWeight={600}>
          Recently Listed
        </Typography>
        {status === 'loading' && <Typography>Loading…</Typography>}
        <Grid container spacing={3}>
          {items.slice(0, 8).map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item._id}>
              <EquipmentCard equipment={item} />
            </Grid>
          ))}
        </Grid>
        {items.length === 0 && status === 'succeeded' && (
          <Typography color="text.secondary">No equipment listed yet. Be the first to add one!</Typography>
        )}
      </Container>
    </Box>
  );
}
