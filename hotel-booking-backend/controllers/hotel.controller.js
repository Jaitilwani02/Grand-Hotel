const { Op } = require('sequelize');
const { Hotel } = require('../models/hotel.model');

// ─── GET ALL HOTELS ───────────────────────────────────────────────────────────
// GET /api/hotels
// Query: ?category=Villas&search=sands&popular=true&bestToday=true
exports.getHotels = async (req, res) => {
  const { category, search, popular, bestToday } = req.query;

  const where = {};

  if (category && category !== 'All') {
    where.category = category;
  }

  if (search) {
    where[Op.or] = [
      { name:     { [Op.like]: `%${search}%` } },
      { location: { [Op.like]: `%${search}%` } },
      { city:     { [Op.like]: `%${search}%` } },
    ];
  }

  if (popular === 'true')   where.isPopular   = true;
  if (bestToday === 'true') where.isBestToday = true;

  const hotels = await Hotel.findAll({ where, order: [['createdAt', 'DESC']] });
  return res.json({ success: true, hotels });
};

// ─── GET SINGLE HOTEL ─────────────────────────────────────────────────────────
// GET /api/hotels/:id
exports.getHotel = async (req, res) => {
  const hotel = await Hotel.findByPk(req.params.id);
  if (!hotel) return res.status(404).json({ success: false, message: 'Hotel not found' });
  return res.json({ success: true, hotel });
};

// ─── CREATE HOTEL (Admin only) ────────────────────────────────────────────────
// POST /api/hotels
// Body: { name, location, city, price, rating, image, category, description, beds, baths, isPopular, isBestToday, originalPrice }
exports.createHotel = async (req, res) => {
  const {
    name, location, city, price, rating,
    image, category, description, beds, baths,
    isPopular, isBestToday, originalPrice,
  } = req.body;

  if (!name || !location || !city || !price)
    return res.status(400).json({ success: false, message: 'name, location, city and price are required' });

  const hotel = await Hotel.create({
    name, location, city, price, rating,
    image, category, description, beds, baths,
    isPopular, isBestToday, originalPrice,
  });

  return res.status(201).json({ success: true, hotel });
};

// ─── UPDATE HOTEL (Admin only) ────────────────────────────────────────────────
// PUT /api/hotels/:id
exports.updateHotel = async (req, res) => {
  const hotel = await Hotel.findByPk(req.params.id);
  if (!hotel) return res.status(404).json({ success: false, message: 'Hotel not found' });

  await hotel.update(req.body);
  return res.json({ success: true, hotel });
};

// ─── DELETE HOTEL (Admin only) ────────────────────────────────────────────────
// DELETE /api/hotels/:id
exports.deleteHotel = async (req, res) => {
  const hotel = await Hotel.findByPk(req.params.id);
  if (!hotel) return res.status(404).json({ success: false, message: 'Hotel not found' });

  await hotel.destroy();
  return res.json({ success: true, message: 'Hotel deleted' });
};
