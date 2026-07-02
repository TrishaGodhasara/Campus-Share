import React, { useEffect, useState } from 'react';
import { Container, Typography, Grid, TextField, Button, Stack, Box, Tabs, Tab } from '@mui/material';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { userAPI } from '../services/api';
import { updateUserProfile } from '../redux/slices/userSlice';
import UserProfile from '../components/UserProfile';
import EquipmentCard from '../components/EquipmentCard';

export default function UserProfilePage() {
  const { userId } = useParams();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.currentUser);
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState({ borrowed: [], lent: [] });
  const [tab, setTab] = useState(0);
  const [editForm, setEditForm] = useState({ name: '', phone: '' });

  const isSelf = currentUser?._id === userId;

  useEffect(() => {
    userAPI.getProfile(userId).then((res) => {
      setProfile(res.data);
      setEditForm({ name: res.data.name, phone: res.data.phone });
    });
    if (isSelf) {
      userAPI.getHistory(userId).then((res) => setHistory(res.data)).catch(() => {});
    }
  }, [userId, isSelf]);

  const handleSave = async () => {
    const result = await dispatch(updateUserProfile({ userId, data: editForm })).unwrap();
    setProfile((p) => ({ ...p, ...result }));
  };

  if (!profile) return null;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <UserProfile user={profile} />

      {isSelf && (
        <Box mt={3}>
          <Typography variant="h6" gutterBottom>Edit Profile</Typography>
          <Stack direction="row" spacing={2}>
            <TextField
              label="Name"
              value={editForm.name}
              onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
            />
            <TextField
              label="Phone"
              value={editForm.phone}
              onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
            />
            <Button variant="contained" onClick={handleSave}>Save</Button>
          </Stack>
        </Box>
      )}

      {isSelf && (
        <Box mt={4}>
          <Tabs value={tab} onChange={(e, v) => setTab(v)}>
            <Tab label="Borrowed" />
            <Tab label="Lent Out" />
          </Tabs>
          <Grid container spacing={2} mt={1}>
            {(tab === 0 ? history.borrowed : history.lent).map((b) => (
              <Grid item xs={12} sm={6} md={4} key={b._id}>
                <EquipmentCard equipment={b.equipment} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Container>
  );
}
