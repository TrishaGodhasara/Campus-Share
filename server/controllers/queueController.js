const Queue = require('../models/Queue');
const { equipmentRoom } = require('../socket/examSocket');

exports.getQueue = async (req, res, next) => {
  try {
    const queue = await Queue.findOne({ equipment: req.params.equipmentId })
      .populate('users.user', 'name trustScore');

    res.json({ success: true, data: queue?.users || [] });
  } catch (err) {
    next(err);
  }
};

exports.joinQueue = async (req, res, next) => {
  try {
    let queue = await Queue.findOne({ equipment: req.params.equipmentId });
    if (!queue) queue = await Queue.create({ equipment: req.params.equipmentId, users: [] });

    const alreadyIn = queue.users.some((u) => u.user.toString() === req.user._id.toString());
    if (!alreadyIn) {
      queue.users.push({ user: req.user._id, priorityScore: req.user.trustScore });
      await queue.save();
    }

    req.io.to(equipmentRoom(req.params.equipmentId)).emit('queue-position-updated', {
      equipmentId: req.params.equipmentId,
      queueLength: queue.users.length
    });

    res.json({ success: true, data: queue });
  } catch (err) {
    next(err);
  }
};

exports.leaveQueue = async (req, res, next) => {
  try {
    const queue = await Queue.findOneAndUpdate(
      { equipment: req.params.equipmentId },
      { $pull: { users: { user: req.user._id } } },
      { new: true }
    );

    req.io.to(equipmentRoom(req.params.equipmentId)).emit('queue-position-updated', {
      equipmentId: req.params.equipmentId,
      queueLength: queue?.users.length || 0
    });

    res.json({ success: true, data: queue });
  } catch (err) {
    next(err);
  }
};

exports.getPosition = async (req, res, next) => {
  try {
    const queue = await Queue.findOne({ equipment: req.params.equipmentId });
    if (!queue) return res.json({ success: true, position: -1 });

    const position = queue.users.findIndex((u) => u.user.toString() === req.user._id.toString());
    res.json({ success: true, position: position === -1 ? -1 : position + 1 });
  } catch (err) {
    next(err);
  }
};
