import React, { useEffect } from 'react';
import {
  Container, Typography, List, ListItem, ListItemText, IconButton, Box, Chip, Divider
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications, markNotificationRead, deleteNotification } from '../redux/slices/notificationSlice';
import socketService from '../services/socketService';

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleClick = (notification) => {
    if (!notification.read) {
      dispatch(markNotificationRead(notification._id));
      socketService.markNotificationRead(notification._id);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>Notifications</Typography>
      <List>
        {items.map((n) => (
          <React.Fragment key={n._id}>
            <ListItem
              onClick={() => handleClick(n)}
              sx={{ bgcolor: n.read ? 'transparent' : 'action.hover', cursor: 'pointer', borderRadius: 1 }}
              secondaryAction={
                <IconButton edge="end" onClick={(e) => { e.stopPropagation(); dispatch(deleteNotification(n._id)); }}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              }
            >
              <ListItemText
                primary={
                  <Box display="flex" alignItems="center" gap={1}>
                    {!n.read && <Chip size="small" label="new" color="primary" />}
                    {n.message}
                  </Box>
                }
                secondary={new Date(n.createdAt).toLocaleString()}
              />
            </ListItem>
            <Divider component="li" />
          </React.Fragment>
        ))}
      </List>
      {items.length === 0 && <Typography color="text.secondary">No notifications.</Typography>}
    </Container>
  );
}
