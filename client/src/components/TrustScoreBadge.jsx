import React from 'react';
import { Chip, Tooltip } from '@mui/material';
import ShieldIcon from '@mui/icons-material/Shield';

function getColor(score) {
  if (score >= 75) return 'success';
  if (score >= 50) return 'warning';
  return 'error';
}

export default function TrustScoreBadge({ score = 0, size = 'medium' }) {
  return (
    <Tooltip title="Trust score reflects on-time returns, item condition, and responsiveness">
      <Chip
        icon={<ShieldIcon />}
        label={`Trust ${Math.round(score)}`}
        color={getColor(score)}
        size={size}
        variant="filled"
      />
    </Tooltip>
  );
}
