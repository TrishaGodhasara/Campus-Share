import React, { useEffect } from 'react';
import {
  Container, Typography, Tabs, Tab, Box, Table, TableHead, TableRow, TableCell,
  TableBody, Chip, Button, Stack
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchUserBookings, approveBooking, rejectBooking, returnBooking } from '../redux/slices/bookingSlice';
import socketService from '../services/socketService';

const STATUS_COLORS = {
  pending: 'default', active: 'warning', returned: 'success',
  overdue: 'error', completed: 'success', rejected: 'error', cancelled: 'default'
};

export default function DashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.currentUser);
  const { items: bookings } = useSelector((state) => state.bookings);
  const [tab, setTab] = React.useState(0);

  const role = tab === 0 ? 'borrower' : 'owner';

  useEffect(() => {
    if (currentUser) dispatch(fetchUserBookings({ userId: currentUser._id, role }));
  }, [currentUser, role, dispatch]);

  const handleApprove = (bookingId) => {
    dispatch(approveBooking(bookingId));
    socketService.approveBorrow(bookingId);
  };

  const handleReject = (bookingId) => {
    dispatch(rejectBooking(bookingId));
    socketService.rejectBorrow(bookingId);
  };

  const handleReturn = (bookingId) => {
    dispatch(returnBooking(bookingId));
    socketService.returnEquipment(bookingId);
  };

  if (!currentUser) return null;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" fontWeight={600}>Dashboard</Typography>
        <Button variant="contained" onClick={() => navigate('/list-equipment')}>+ List Equipment</Button>
      </Box>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Items I'm Borrowing" />
        <Tab label="Items I Lent Out" />
      </Tabs>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Equipment</TableCell>
            <TableCell>{role === 'borrower' ? 'Owner' : 'Borrower'}</TableCell>
            <TableCell>Dates</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {bookings.map((b) => (
            <TableRow key={b._id}>
              <TableCell>{b.equipment?.name}</TableCell>
              <TableCell>{role === 'borrower' ? b.owner?.name : b.borrower?.name}</TableCell>
              <TableCell>
                {new Date(b.borrowStartDate).toLocaleDateString()} – {new Date(b.borrowEndDate).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <Chip size="small" label={b.status} color={STATUS_COLORS[b.status]} />
              </TableCell>
              <TableCell align="right">
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  {role === 'owner' && b.status === 'pending' && (
                    <>
                      <Button size="small" onClick={() => handleApprove(b._id)}>Approve</Button>
                      <Button size="small" color="error" onClick={() => handleReject(b._id)}>Reject</Button>
                    </>
                  )}
                  {b.status === 'active' && (
                    <Button size="small" onClick={() => handleReturn(b._id)}>Mark Returned</Button>
                  )}
                  <Button size="small" onClick={() => navigate(`/chat/${b._id}`)}>Chat</Button>
                </Stack>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {bookings.length === 0 && (
        <Typography color="text.secondary" mt={3}>Nothing here yet.</Typography>
      )}
    </Container>
  );
}
