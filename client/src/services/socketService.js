import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket = null;

function connect(token) {
  if (socket?.connected) return socket;

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000
  });

  socket.on('connect_error', (err) => {
    console.error('Socket connection error:', err.message);
  });

  return socket;
}

function disconnect() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

function getSocket() {
  if (!socket) throw new Error('Socket not connected. Call connect(token) first.');
  return socket;
}

// ---- Equipment room ----
function joinEquipment(equipmentId) {
  getSocket().emit('subscribe-equipment', equipmentId);
}

function leaveEquipment(equipmentId) {
  getSocket().emit('unsubscribe-equipment', equipmentId);
}

// ---- Booking actions ----
function requestBorrow(equipmentId, bookingId) {
  getSocket().emit('request-borrow', { equipmentId, bookingId });
}

function approveBorrow(bookingId) {
  getSocket().emit('approve-request', { bookingId });
}

function rejectBorrow(bookingId) {
  getSocket().emit('reject-request', { bookingId });
}

function returnEquipment(bookingId) {
  getSocket().emit('return-equipment', { bookingId });
}

// ---- Chat ----
function sendMessage(bookingId, message, recipientId) {
  getSocket().emit('send-message', { bookingId, message, recipientId });
}

function sendTyping(bookingId, recipientId, isTyping) {
  getSocket().emit('typing', { bookingId, recipientId, isTyping });
}

// ---- Queue ----
function joinQueue(equipmentId) {
  getSocket().emit('join-queue', { equipmentId });
}

function leaveQueue(equipmentId) {
  getSocket().emit('leave-queue', { equipmentId });
}

// ---- Notifications ----
function markNotificationRead(notificationId) {
  getSocket().emit('mark-read', { notificationId });
}

// ---- Listeners ----
function onEquipmentUpdated(callback) {
  getSocket().on('equipment-status-updated', callback);
  return () => getSocket().off('equipment-status-updated', callback);
}

function onBookingRequestReceived(callback) {
  getSocket().on('booking-request-received', callback);
  return () => getSocket().off('booking-request-received', callback);
}

function onBookingApproved(callback) {
  getSocket().on('booking-approved', callback);
  return () => getSocket().off('booking-approved', callback);
}

function onBookingRejected(callback) {
  getSocket().on('booking-rejected', callback);
  return () => getSocket().off('booking-rejected', callback);
}

function onItemReturned(callback) {
  getSocket().on('item-returned', callback);
  return () => getSocket().off('item-returned', callback);
}

function onItemOverdue(callback) {
  getSocket().on('item-overdue', callback);
  return () => getSocket().off('item-overdue', callback);
}

function onQueuePositionUpdated(callback) {
  getSocket().on('queue-position-updated', callback);
  return () => getSocket().off('queue-position-updated', callback);
}

function onItemAvailable(callback) {
  getSocket().on('item-available', callback);
  return () => getSocket().off('item-available', callback);
}

function onMessageReceived(callback) {
  getSocket().on('message-received', callback);
  return () => getSocket().off('message-received', callback);
}

function onTyping(callback) {
  getSocket().on('typing', callback);
  return () => getSocket().off('typing', callback);
}

function onNotification(callback) {
  getSocket().on('notification', callback);
  return () => getSocket().off('notification', callback);
}

const socketService = {
  connect,
  disconnect,
  getSocket,
  joinEquipment,
  leaveEquipment,
  requestBorrow,
  approveBorrow,
  rejectBorrow,
  returnEquipment,
  sendMessage,
  sendTyping,
  joinQueue,
  leaveQueue,
  markNotificationRead,
  onEquipmentUpdated,
  onBookingRequestReceived,
  onBookingApproved,
  onBookingRejected,
  onItemReturned,
  onItemOverdue,
  onQueuePositionUpdated,
  onItemAvailable,
  onMessageReceived,
  onTyping,
  onNotification
};

export default socketService;
