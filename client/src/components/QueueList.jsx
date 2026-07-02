import React, { useEffect, useState, useCallback } from 'react';
import { List, ListItem, ListItemAvatar, ListItemText, Avatar, Typography, Button, Box, Chip } from '@mui/material';
import { queueAPI } from '../services/api';
import { useSelector } from 'react-redux';

export default function QueueList({ equipmentId }) {
  const currentUser = useSelector((state) => state.user.currentUser);
  const [queue, setQueue] = useState([]);
  const [myPosition, setMyPosition] = useState(-1);

  const loadQueue = useCallback(async () => {
    const res = await queueAPI.getQueue(equipmentId);
    setQueue(res.data);
    if (currentUser) {
      const posRes = await queueAPI.getPosition(equipmentId);
      setMyPosition(posRes.position);
    }
  }, [equipmentId, currentUser]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const handleJoin = async () => {
    await queueAPI.join(equipmentId);
    loadQueue();
  };

  const handleLeave = async () => {
    await queueAPI.leave(equipmentId);
    loadQueue();
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
        <Typography variant="h6">Queue ({queue.length})</Typography>
        {myPosition > 0 ? (
          <Button size="small" color="error" onClick={handleLeave}>Leave Queue</Button>
        ) : (
          <Button size="small" variant="contained" onClick={handleJoin}>Join Queue</Button>
        )}
      </Box>

      {myPosition > 0 && (
        <Chip label={`Your position: #${myPosition}`} color="primary" sx={{ mb: 1 }} />
      )}

      <List dense>
        {queue.map((entry, idx) => (
          <ListItem key={entry.user?._id || idx}>
            <ListItemAvatar>
              <Avatar>{entry.user?.name?.[0] || '?'}</Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={`#${idx + 1} ${entry.user?.name || 'Unknown'}`}
              secondary={idx === 0 ? 'Next in line' : null}
            />
          </ListItem>
        ))}
        {queue.length === 0 && (
          <Typography variant="body2" color="text.secondary">No one in queue yet.</Typography>
        )}
      </List>
    </Box>
  );
}
