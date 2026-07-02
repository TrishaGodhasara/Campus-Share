import React, { useEffect, useState, useMemo } from 'react';
import { Container, Typography, Grid, Paper, Box } from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { useSelector } from 'react-redux';
import { userAPI } from '../services/api';

const COLORS = ['#1E5F5A', '#E8A33D', '#C4453B', '#3E8E5A', '#7B6FA8'];

export default function AnalyticsPage() {
  const currentUser = useSelector((state) => state.user.currentUser);
  const [history, setHistory] = useState({ borrowed: [], lent: [] });

  useEffect(() => {
    if (currentUser) {
      userAPI.getHistory(currentUser._id).then((res) => setHistory(res.data)).catch(() => {});
    }
  }, [currentUser]);

  const usageByEquipment = useMemo(() => {
    const counts = {};
    history.lent.forEach((b) => {
      const name = b.equipment?.name || 'Unknown';
      counts[name] = (counts[name] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [history.lent]);

  const statusBreakdown = useMemo(() => {
    const counts = {};
    history.lent.forEach((b) => {
      counts[b.status] = (counts[b.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [history.lent]);

  const damageIncidents = history.lent.filter((b) => b.damageReport).length;
  const reliableBorrowers = new Set(
    history.lent.filter((b) => b.returnedOnTime).map((b) => b.borrower?._id || b.borrower)
  ).size;

  if (!currentUser) return null;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>Owner Analytics</Typography>

      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={4}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="caption" color="text.secondary">Total Bookings</Typography>
            <Typography variant="h4">{history.lent.length}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="caption" color="text.secondary">Damage Incidents</Typography>
            <Typography variant="h4" color="error.main">{damageIncidents}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="caption" color="text.secondary">Reliable Borrowers</Typography>
            <Typography variant="h4" color="success.main">{reliableBorrowers}</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 2, height: 350 }}>
            <Typography variant="subtitle1" gutterBottom>Usage by Equipment</Typography>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={usageByEquipment}>
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#1E5F5A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 2, height: 350 }}>
            <Typography variant="subtitle1" gutterBottom>Booking Status Breakdown</Typography>
            <ResponsiveContainer width="100%" height="90%">
              <PieChart>
                <Pie data={statusBreakdown} dataKey="value" nameKey="name" outerRadius={100} label>
                  {statusBreakdown.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {history.lent.length === 0 && (
        <Box mt={4}>
          <Typography color="text.secondary">List equipment and get bookings to see analytics here.</Typography>
        </Box>
      )}
    </Container>
  );
}
