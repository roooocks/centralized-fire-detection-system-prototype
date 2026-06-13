const express = require('express');
const {
  getFloors,
  createFloor,
  updateFloorName,
  updateFloorOrders,
  updateFloorImagePath,
  deleteFloorById,
} = require('../controller/floor.controller');
const { authenticateToken } = require('../utils/auth.middleware');
const { uploadFloorImage } = require('../utils/floor-image-upload.middleware');

const router = express.Router();

router.get('/', getFloors);
router.post('/', authenticateToken, createFloor);
router.patch('/:id', authenticateToken, updateFloorName);
router.put('/order', authenticateToken, updateFloorOrders);
router.post(
  '/:id/image',
  authenticateToken,
  uploadFloorImage.single('image'),
  updateFloorImagePath
);
router.delete('/:id', authenticateToken, deleteFloorById);

module.exports = router;
