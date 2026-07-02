import React, { useState } from 'react';
import { Box, Rating, TextField, Button, Typography, Stack } from '@mui/material';

export default function RatingComponent({ onSubmit, label = 'Rate your experience' }) {
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!score) return;
    onSubmit({ score, comment });
    setSubmitted(true);
  };

  if (submitted) {
    return <Typography color="success.main">Thanks for your feedback!</Typography>;
  }

  return (
    <Box>
      <Typography variant="subtitle1" gutterBottom>{label}</Typography>
      <Stack spacing={2}>
        <Rating
          value={score}
          onChange={(e, newValue) => setScore(newValue)}
          size="large"
        />
        <TextField
          label="Comment (optional)"
          multiline
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <Button variant="contained" disabled={!score} onClick={handleSubmit} sx={{ alignSelf: 'flex-start' }}>
          Submit Rating
        </Button>
      </Stack>
    </Box>
  );
}
