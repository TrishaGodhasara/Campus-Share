import React from 'react';
import { Box, Avatar, Typography, Stack, Chip, Divider, Grid, Paper } from '@mui/material';
import TrustScoreBadge from './TrustScoreBadge';

export default function UserProfile({ user }) {
  if (!user) return null;

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Avatar sx={{ width: 64, height: 64, fontSize: 28 }}>{user.name?.[0]}</Avatar>
        <Box>
          <Typography variant="h6">{user.name}</Typography>
          <Typography variant="body2" color="text.secondary">{user.email}</Typography>
          <Box mt={1}><TrustScoreBadge score={user.trustScore} /></Box>
        </Box>
      </Stack>

      <Divider sx={{ my: 2 }} />

      <Grid container spacing={2}>
        <Grid item xs={6} sm={3}>
          <Typography variant="caption" color="text.secondary">Borrower Rating</Typography>
          <Typography variant="h6">{user.borrowerRating?.toFixed(1) || '0.0'} ★</Typography>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Typography variant="caption" color="text.secondary">Owner Rating</Typography>
          <Typography variant="h6">{user.ownerRating?.toFixed(1) || '0.0'} ★</Typography>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Typography variant="caption" color="text.secondary">Items Owned</Typography>
          <Typography variant="h6">{user.equipmentOwned?.length || 0}</Typography>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Typography variant="caption" color="text.secondary">Borrows Completed</Typography>
          <Typography variant="h6">{user.borrowingHistory?.length || 0}</Typography>
        </Grid>
      </Grid>

      {user.badges?.length > 0 && (
        <>
          <Divider sx={{ my: 2 }} />
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {user.badges.map((badge) => (
              <Chip key={badge} label={badge} size="small" sx={{ mb: 1 }} />
            ))}
          </Stack>
        </>
      )}
    </Paper>
  );
}
