const Queue = require('../models/Queue');
const { createNotification, equipmentRoom } = require('../socket/examSocket');

async function addToQueue(equipmentId, userId, priorityScore = 0) {
  let queue = await Queue.findOne({ equipment: equipmentId });
  if (!queue) queue = await Queue.create({ equipment: equipmentId, users: [] });

  const alreadyIn = queue.users.some((u) => u.user.toString() === userId.toString());
  if (!alreadyIn) {
    queue.users.push({ user: userId, priorityScore });
    queue.users.sort((a, b) => b.priorityScore - a.priorityScore);
    await queue.save();
  }

  return queue;
}

async function removeFromQueue(equipmentId, userId) {
  return Queue.findOneAndUpdate(
    { equipment: equipmentId },
    { $pull: { users: { user: userId } } },
    { new: true }
  );
}

async function getNextInQueue(equipmentId) {
  const queue = await Queue.findOne({ equipment: equipmentId });
  if (!queue || queue.users.length === 0) return null;
  return queue.users[0];
}

async function notifyNextUser(io, equipmentId, equipmentName) {
  const next = await getNextInQueue(equipmentId);
  if (!next) return null;

  await createNotification(io, {
    recipient: next.user,
    type: 'item-available',
    message: `${equipmentName} is now available for you to borrow`,
    relatedEquipment: equipmentId
  });

  io.to(equipmentRoom(equipmentId)).emit('queue-position-updated', { equipmentId });

  return next;
}

module.exports = { addToQueue, removeFromQueue, getNextInQueue, notifyNextUser };
