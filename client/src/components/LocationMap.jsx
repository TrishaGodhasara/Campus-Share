import React from 'react';
import { Box, Typography, Button, Stack } from '@mui/material';
import DirectionsIcon from '@mui/icons-material/Directions';

export default function LocationMap({ location, label = 'Pickup Location' }) {
  if (!location) {
    return <Typography variant="body2" color="text.secondary">No location provided.</Typography>;
  }

  const embedSrc = `https://www.google.com/maps?q=${encodeURIComponent(location)}&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(location)}`;

  return (
    <Box>
      <Typography variant="h6" gutterBottom>{label}</Typography>
      <Box sx={{ borderRadius: 2, overflow: 'hidden', border: 1, borderColor: 'divider' }}>
        <iframe
          title="location-map"
          src={embedSrc}
          width="100%"
          height="300"
          style={{ border: 0 }}
          loading="lazy"
        />
      </Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mt={1}>
        <Typography variant="body2" color="text.secondary">{location}</Typography>
        <Button
          size="small"
          startIcon={<DirectionsIcon />}
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Directions
        </Button>
      </Stack>
    </Box>
  );
}
