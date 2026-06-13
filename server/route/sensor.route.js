const express = require('express');

const {
  upsertSensor,
  getSensorsByFloorId,
  searchSensorStatuses,
  searchDetectEvents,
  deleteSensorById,
  updateSensorNameById,
  updateSensorPositionById,
} = require('../controller/sensor.controller');
const { authenticateToken } = require('../utils/auth.middleware');

const router = express.Router();

router.post('/', authenticateToken, upsertSensor);
router.get('/search', searchSensorStatuses);
router.get('/detect', searchDetectEvents);
router.get('/:floor_id', getSensorsByFloorId);
router.delete('/:id', authenticateToken, deleteSensorById);
router.put('/:id', authenticateToken, updateSensorNameById);
router.patch('/:id/position', authenticateToken, updateSensorPositionById);

module.exports = router;
