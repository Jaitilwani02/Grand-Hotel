const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/hotel.controller');
const { authenticate } = require('../middleware/auth.middleware');

// ─── Public routes ────────────────────────────────────────────────────────────
router.get('/',    ctrl.getHotels);   // GET /api/hotels
router.get('/:id', ctrl.getHotel);   // GET /api/hotels/:id

// ─── Admin routes (protected) ─────────────────────────────────────────────────
router.post('/',    authenticate, ctrl.createHotel);   // POST   /api/hotels
router.put('/:id',  authenticate, ctrl.updateHotel);   // PUT    /api/hotels/:id
router.delete('/:id', authenticate, ctrl.deleteHotel); // DELETE /api/hotels/:id

module.exports = router;
