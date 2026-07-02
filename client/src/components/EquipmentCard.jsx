import React from 'react';
import { Card, CardMedia, CardContent, CardActionArea, Typography, Chip, Box, Avatar, Rating } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const STATUS_COLORS = {
  available: 'success',
  'in-use': 'warning',
  maintenance: 'error'
};

export default function EquipmentCard({ equipment }) {
  const navigate = useNavigate();

  if (!equipment) return null;

  return (
    <Card>
      <CardActionArea onClick={() => navigate(`/equipment/${equipment._id}`)}>
        <CardMedia
          component="img"
          height="160"
          image={equipment.photos?.[0] || 'https://placehold.co/400x300?text=No+Photo'}
          alt={equipment.name}
        />
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
            <Typography variant="h6" noWrap sx={{ maxWidth: '75%' }}>
              {equipment.name}
            </Typography>
            <Chip
              size="small"
              label={equipment.currentStatus}
              color={STATUS_COLORS[equipment.currentStatus] || 'default'}
            />
          </Box>

          <Typography variant="body2" color="text.secondary" noWrap>
            {equipment.category}
          </Typography>

          <Box display="flex" alignItems="center" gap={1} mt={1.5}>
            <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>
              {equipment.owner?.name?.[0] || '?'}
            </Avatar>
            <Typography variant="body2">{equipment.owner?.name}</Typography>
          </Box>

          <Box display="flex" alignItems="center" gap={0.5} mt={0.5}>
            <Rating value={equipment.rating || 0} readOnly size="small" precision={0.5} />
            <Typography variant="caption" color="text.secondary">
              ({equipment.rating?.toFixed(1) || '0.0'})
            </Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
