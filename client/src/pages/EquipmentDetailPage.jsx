import React, { useEffect, useState } from 'react';
import {
  Container, Grid, Typography, Box, Chip, Button, Divider, Stack, Avatar, ImageList, ImageListItem
} from '@mui/material';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEquipmentById, clearSelected, updateEquipmentStatus } from '../redux/slices/equipmentSlice';
import { createBooking } from '../redux/slices/bookingSlice';
import RequestModal from '../components/RequestModal';
import QueueList from '../components/QueueList';
import LocationMap from '../components/LocationMap';
import TrustScoreBadge from '../components/TrustScoreBadge';
import { ratingAPI } from '../services/api';
import socketService from '../services/socketService';

const STATUS_COLORS = { available: 'success', 'in-use': 'warning', maintenance: 'error' };

export default function EquipmentDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const equipment = useSelector((state) => state.equipment.selected);
  const currentUser = useSelector((state) => state.user.currentUser);
  const [modalOpen, setModalOpen] = useState(false);
  const [ratings, setRatings] = useState([]);

  useEffect(() => {
    dispatch(fetchEquipmentById(id));
    ratingAPI.getForEquipment(id).then((res) => setRatings(res.data)).catch(() => {});

    socketService.joinEquipment(id);
    const unsub = socketService.onEquipmentUpdated(({ equipmentId, status }) => {
      dispatch(updateEquipmentStatus({ equipmentId, status }));
    });

    return () => {
      socketService.leaveEquipment(id);
      unsub();
      dispatch(clearSelected());
    };
  }, [id, dispatch]);

  const handleRequest = async (bookingData) => {
    const result = await dispatch(createBooking(bookingData)).unwrap();
    socketService.requestBorrow(bookingData.equipment, result._id);
    setModalOpen(false);
  };

  if (!equipment) return null;

  const isOwner = currentUser?._id === equipment.owner?._id;
  const canRequest = currentUser && !isOwner && equipment.currentStatus === 'available';

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={7}>
          <ImageList cols={equipment.photos?.length > 1 ? 2 : 1} gap={8}>
            {(equipment.photos?.length ? equipment.photos : ['https://placehold.co/600x400?text=No+Photo']).map((src, i) => (
              <ImageListItem key={i}>
                <img src={src} alt={equipment.name} style={{ borderRadius: 8 }} />
              </ImageListItem>
            ))}
          </ImageList>

          <Box mt={3}>
            <Typography variant="h6" gutterBottom>Description</Typography>
            <Typography variant="body1" color="text.secondary">{equipment.description}</Typography>
          </Box>

          {equipment.location && (
            <Box mt={3}><LocationMap location={equipment.location} /></Box>
          )}

          <Box mt={3}>
            <QueueList equipmentId={equipment._id} />
          </Box>
        </Grid>

        <Grid item xs={12} md={5}>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start">
            <Typography variant="h4" fontWeight={700}>{equipment.name}</Typography>
            <Chip label={equipment.currentStatus} color={STATUS_COLORS[equipment.currentStatus]} />
          </Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>{equipment.category}</Typography>

          <Divider sx={{ my: 2 }} />

          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar>{equipment.owner?.name?.[0]}</Avatar>
            <Box>
              <Typography variant="subtitle1">{equipment.owner?.name}</Typography>
              <TrustScoreBadge score={equipment.owner?.trustScore} size="small" />
            </Box>
          </Stack>

          <Divider sx={{ my: 2 }} />

          <Typography variant="body2">Max borrow: {equipment.borrowingRules?.maxDays || 7} days</Typography>
          {equipment.borrowingRules?.depositRequired > 0 && (
            <Typography variant="body2">Deposit required: ₹{equipment.borrowingRules.depositRequired}</Typography>
          )}

          <Button
            variant="contained"
            size="large"
            fullWidth
            sx={{ mt: 3 }}
            disabled={!canRequest}
            onClick={() => setModalOpen(true)}
          >
            {isOwner ? 'You own this item' : equipment.currentStatus === 'available' ? 'Request to Borrow' : 'Currently Unavailable'}
          </Button>

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>Reviews ({ratings.length})</Typography>
          <Stack spacing={1.5}>
            {ratings.map((r) => (
              <Box key={r._id}>
                <Typography variant="subtitle2">{r.rater?.name} — {r.score}★</Typography>
                {r.comment && <Typography variant="body2" color="text.secondary">{r.comment}</Typography>}
              </Box>
            ))}
            {ratings.length === 0 && <Typography variant="body2" color="text.secondary">No reviews yet.</Typography>}
          </Stack>
        </Grid>
      </Grid>

      <RequestModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        equipment={equipment}
        onSubmit={handleRequest}
      />
    </Container>
  );
}
