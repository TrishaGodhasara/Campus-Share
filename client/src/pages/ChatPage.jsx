import React, { useEffect, useState } from 'react';
import { Container, Typography, Box } from '@mui/material';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { bookingAPI } from '../services/api';
import ChatInterface from '../components/ChatInterface';

export default function ChatPage() {
  const { bookingId } = useParams();
  const currentUser = useSelector((state) => state.user.currentUser);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    bookingAPI.getById(bookingId).then((res) => setBooking(res.data));
  }, [bookingId]);

  if (!booking || !currentUser) return null;

  const isOwner = currentUser._id === booking.owner._id;
  const recipient = isOwner ? booking.borrower : booking.owner;

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        Chat about {booking.equipment?.name}
      </Typography>
      <Box>
        <ChatInterface bookingId={bookingId} recipientId={recipient._id} recipientName={recipient.name} />
      </Box>
    </Container>
  );
}
