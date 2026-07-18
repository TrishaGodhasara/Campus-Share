const Equipment = require('../models/Equipment');
const { cacheGet, cacheSet, cacheDel } = require('../redis/redisConfig');

exports.getAllEquipment = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const equipment = await Equipment.find({ isDeleted: false })
      .populate('owner', 'name trustScore ownerRating')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Equipment.countDocuments({ isDeleted: false });

    res.json({ success: true, data: equipment, total, page: Number(page) });
  } catch (err) {
    next(err);
  }
};

exports.getEquipmentById = async (req, res, next) => {
  try {
    const cacheKey = `equipment:${req.params.id}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return res.json({ success: true, data: cached, cached: true });

    const equipment = await Equipment.findOne({ _id: req.params.id, isDeleted: false })
      .populate('owner', 'name trustScore ownerRating phone')
      .populate('currentBorrower', 'name');

    if (!equipment) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    await cacheSet(cacheKey, equipment, 300);
    res.json({ success: true, data: equipment });
  } catch (err) {
    next(err);
  }
};

exports.createEquipment = async (req, res, next) => {
  try {
    const equipment = await Equipment.create({ ...req.body, owner: req.user._id });
    res.status(201).json({ success: true, data: equipment });
  } catch (err) {
    next(err);
  }
};

exports.updateEquipment = async (req, res, next) => {
  try {
    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }
    if (equipment.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const previousStatus = equipment.currentStatus;
    Object.assign(equipment, req.body);
    await equipment.save();

    await cacheDel(`equipment:${req.params.id}`);

    if (req.body.currentStatus && req.body.currentStatus !== previousStatus) {
      req.io?.to(`equipment:${equipment._id}`).emit('equipment-status-updated', {
        equipmentId: equipment._id,
        status: req.body.currentStatus
      });
    }

    res.json({ success: true, data: equipment });
  } catch (err) {
    next(err);
  }
};

exports.deleteEquipment = async (req, res, next) => {
  try {
    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }
    if (equipment.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    equipment.isDeleted = true;
    await equipment.save();
    await cacheDel(`equipment:${req.params.id}`);

    res.json({ success: true, message: 'Equipment deleted' });
  } catch (err) {
    next(err);
  }
};

exports.getByCategory = async (req, res, next) => {
  try {
    const equipment = await Equipment.find({
      category: req.params.category,
      isDeleted: false
    }).populate('owner', 'name trustScore');

    res.json({ success: true, data: equipment });
  } catch (err) {
    next(err);
  }
};

exports.searchEquipment = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ success: true, data: [] });

    const equipment = await Equipment.find(
      { $text: { $search: q }, isDeleted: false },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .populate('owner', 'name trustScore');

    res.json({ success: true, data: equipment });
  } catch (err) {
    next(err);
  }
};

exports.getAvailable = async (req, res, next) => {
  try {
    const equipment = await Equipment.find({ currentStatus: 'available', isDeleted: false })
      .populate('owner', 'name trustScore');

    res.json({ success: true, data: equipment });
  } catch (err) {
    next(err);
  }
};
