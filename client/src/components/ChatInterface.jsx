import React, { useState, useEffect, useRef } from 'react';
import { Box, TextField, IconButton, Typography, Paper, Stack, Avatar } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { useSelector } from 'react-redux';
import socketService from '../services/socketService';

export default function ChatInterface({ bookingId, recipientId, recipientName }) {
  const currentUser = useSelector((state) => state.user.currentUser);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    const unsubMessage = socketService.onMessageReceived((msg) => {
      if (msg.bookingId === bookingId) {
        setMessages((prev) => [...prev, msg]);
      }
    });
    const unsubTyping = socketService.onTyping((data) => {
      if (data.bookingId === bookingId && data.userId === recipientId) {
        setIsTyping(data.isTyping);
      }
    });
    return () => {
      unsubMessage();
      unsubTyping();
    };
  }, [bookingId, recipientId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    socketService.sendMessage(bookingId, input.trim(), recipientId);
    setInput('');
    socketService.sendTyping(bookingId, recipientId, false);
  };

  const handleChange = (e) => {
    setInput(e.target.value);
    socketService.sendTyping(bookingId, recipientId, e.target.value.length > 0);
  };

  return (
    <Paper variant="outlined" sx={{ display: 'flex', flexDirection: 'column', height: 400 }}>
      <Box sx={{ p: 1.5, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="subtitle1">{recipientName}</Typography>
        {isTyping && <Typography variant="caption" color="text.secondary">typing…</Typography>}
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
        <Stack spacing={1}>
          {messages.map((msg, i) => {
            const isMine = msg.senderId === currentUser?._id;
            return (
              <Box key={i} sx={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end', maxWidth: '75%' }}>
                  {!isMine && <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>{recipientName?.[0]}</Avatar>}
                  <Box
                    sx={{
                      bgcolor: isMine ? 'primary.main' : 'grey.200',
                      color: isMine ? 'primary.contrastText' : 'text.primary',
                      px: 1.5, py: 1, borderRadius: 2
                    }}
                  >
                    <Typography variant="body2">{msg.message}</Typography>
                  </Box>
                </Box>
              </Box>
            );
          })}
          <div ref={bottomRef} />
        </Stack>
      </Box>

      <Box sx={{ p: 1, borderTop: 1, borderColor: 'divider', display: 'flex', gap: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Type a message…"
          value={input}
          onChange={handleChange}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <IconButton color="primary" onClick={handleSend}>
          <SendIcon />
        </IconButton>
      </Box>
    </Paper>
  );
}
