import React, { useState } from 'react';
import { Container, Paper, Typography, TextField, Button, Stack, Alert, Link as MuiLink } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { register } from '../redux/slices/userSlice';
import socketService from '../services/socketService';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await dispatch(register(form)).unwrap();
      socketService.connect(localStorage.getItem('token'));
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Paper variant="outlined" sx={{ p: 4 }}>
        <Typography variant="h5" fontWeight={600} gutterBottom>Create Account</Typography>
        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="Full Name" value={form.name} onChange={update('name')} required />
            <TextField label="Email" type="email" value={form.email} onChange={update('email')} required />
            <TextField label="Phone" value={form.phone} onChange={update('phone')} required />
            <TextField label="Password" type="password" value={form.password} onChange={update('password')} required />
            <Button type="submit" variant="contained" size="large" disabled={submitting}>
              {submitting ? 'Creating account…' : 'Sign Up'}
            </Button>
          </Stack>
        </form>
        <Typography variant="body2" mt={2}>
          Already have an account? <MuiLink component={Link} to="/login">Log in</MuiLink>
        </Typography>
      </Paper>
    </Container>
  );
}
