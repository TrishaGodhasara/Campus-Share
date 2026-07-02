import React, { useMemo } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Box, Typography } from '@mui/material';

const locales = { 'en-US': enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales
});

export default function BookingCalendar({ bookings = [], onSelectSlot, onSelectEvent }) {
  const events = useMemo(
    () =>
      bookings.map((b) => ({
        id: b._id,
        title: `${b.borrower?.name || 'Borrower'} (${b.status})`,
        start: new Date(b.borrowStartDate),
        end: new Date(b.borrowEndDate),
        resource: b
      })),
    [bookings]
  );

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Availability
      </Typography>
      <Box sx={{ height: 500, bgcolor: 'background.paper', borderRadius: 2, p: 1 }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          selectable
          onSelectSlot={onSelectSlot}
          onSelectEvent={onSelectEvent}
          style={{ height: '100%' }}
        />
      </Box>
    </Box>
  );
}
