import React, { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Badge, Menu, MenuItem, Box, Avatar
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/slices/userSlice';
import socketService from '../services/socketService';

export default function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.currentUser);
  const unreadCount = useSelector((state) => state.notifications.unreadCount);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleLogout = () => {
    socketService.disconnect();
    dispatch(logout());
    navigate('/login');
  };

  return (
    <AppBar position="sticky" color="default" elevation={1} sx={{ bgcolor: 'background.paper' }}>
      <Toolbar>
        <Typography
          variant="h6"
          component={Link}
          to="/"
          sx={{ flexGrow: 1, textDecoration: 'none', color: 'primary.main', fontWeight: 700 }}
        >
          CampusShare
        </Typography>

        <Button component={Link} to="/search" sx={{ mr: 1 }}>Browse</Button>

        {currentUser ? (
          <>
            <Button component={Link} to="/dashboard" sx={{ mr: 1 }}>Dashboard</Button>
            <IconButton component={Link} to="/notifications" sx={{ mr: 1 }}>
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
              <Avatar sx={{ width: 32, height: 32 }}>{currentUser.name?.[0]}</Avatar>
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
              <MenuItem onClick={() => { setAnchorEl(null); navigate(`/profile/${currentUser._id}`); }}>
                My Profile
              </MenuItem>
              <MenuItem onClick={() => { setAnchorEl(null); handleLogout(); }}>
                Logout
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Box>
            <Button component={Link} to="/login">Login</Button>
            <Button component={Link} to="/register" variant="contained" sx={{ ml: 1 }}>Sign Up</Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
