const sensorService = require('../service/sensor.service');

const upsertSensor = async (req, res, next) => {
  try {
    const sensor = await sensorService.upsertSensor(req.body);
    res.status(200).json(sensor);
  } catch (error) {
    next(error);
  }
};

const getSensorsByFloorId = async (req, res, next) => {
  try {
    const sensors = await sensorService.getSensorsByFloorId(req.params.floor_id);
    res.status(200).json(sensors);
  } catch (error) {
    next(error);
  }
};

const searchSensorStatuses = async (req, res, next) => {
  try {
    const sensors = await sensorService.searchSensorStatuses(req.query);
    res.status(200).json(sensors);
  } catch (error) {
    next(error);
  }
};

const searchDetectEvents = async (req, res, next) => {
  try {
    const events = await sensorService.searchDetectEvents(req.query);
    res.status(200).json(events);
  } catch (error) {
    next(error);
  }
};

const deleteSensorById = async (req, res, next) => {
  try {
    const result = await sensorService.deleteSensorById(req.params.id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const updateSensorNameById = async (req, res, next) => {
  try {
    const result = await sensorService.updateSensorNameById(req.params.id, req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const updateSensorPositionById = async (req, res, next) => {
  try {
    const result = await sensorService.updateSensorPositionById(
      req.params.id,
      req.query
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  upsertSensor,
  getSensorsByFloorId,
  searchSensorStatuses,
  searchDetectEvents,
  deleteSensorById,
  updateSensorNameById,
  updateSensorPositionById,
};
