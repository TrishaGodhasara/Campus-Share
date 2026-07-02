import React, { useEffect, useState } from 'react';
import { Snackbar, Alert } from '@mui/material';
import { useDispatch } from 'react-redux';
import socketService from '../services/socketService';
import { addNotification } from '../redux/slices/notificationSlice';

export default function NotificationAlert() {
  const dispatch = useDispatch();
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const unsubscribe = socketService.onNotification((notification) => {
      dispatch(addNotification(notification));
      setToast(notification);
    });
    return unsubscribe;
  }, [dispatch]);

  const handleClose = (_, reason) => {
    if (reason === 'clickaway') return;
    setToast(null);
  };

  return (
    <Snackbar
      open={Boolean(toast)}
      autoHideDuration={5000}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
    >
      <Alert severity="info" onClose={handleClose} variant="filled" sx={{ width: '100%' }}>
        {toast?.message}
      </Alert>
    </Snackbar>
  );
}
