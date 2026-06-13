const sensorsModel = require('../model/sensors.model');
const {
  validateSensorUpsertInput,
  validateSensorStatusFilters,
  validateSensorDetectFilters,
  parseFloorId,
  parseSensorId,
  validateSensorName,
  validateSensorPosition,
} = require('../utils/validation.utils');

const upsertSensor = async (sensorData) => {
  try {
    const { sensorId, description, floor, gatewayId, x, y } =
      validateSensorUpsertInput(sensorData);

    return await sensorsModel.upsertSensor(
      sensorId,
      description,
      floor,
      gatewayId,
      x,
      y
    );
  } catch (error) {
    throw error;
  }
};

const getSensorsByFloorId = async (floorId) => {
  try {
    const parsedFloorId = parseFloorId(floorId);

    return await sensorsModel.getSensorsByFloorId(parsedFloorId);
  } catch (error) {
    throw error;
  }
};

const searchSensorStatuses = async (query) => {
  try {
    const filters = validateSensorStatusFilters(query);

    return await sensorsModel.searchSensorStatuses(filters);
  } catch (error) {
    throw error;
  }
};

const searchDetectEvents = async (query) => {
  try {
    const filters = validateSensorDetectFilters(query);

    if (Object.keys(filters).length === 0) {
      const error = new Error('at least one search condition is required');
      error.status = 400;
      throw error;
    }

    return await sensorsModel.searchDetectEvents(filters);
  } catch (error) {
    throw error;
  }
};

const deleteSensorById = async (id) => {
  try {
    const parsedId = parseSensorId(id);
    const deletedSensor = await sensorsModel.deleteSensorById(parsedId);

    if (!deletedSensor) {
      const error = new Error('sensor not found');
      error.status = 404;
      throw error;
    }

    return { message: '삭제되었습니다.' };
  } catch (error) {
    throw error;
  }
};

const updateSensorNameById = async (id, query) => {
  try {
    const parsedId = parseSensorId(id);
    const name = validateSensorName(query?.name);
    const updatedSensor = await sensorsModel.updateSensorNameById(parsedId, name);

    if (!updatedSensor) {
      const error = new Error('sensor not found');
      error.status = 404;
      throw error;
    }

    return { name: updatedSensor.description };
  } catch (error) {
    throw error;
  }
};

const updateSensorPositionById = async (id, query) => {
  try {
    const parsedId = parseSensorId(id);
    const { x, y } = validateSensorPosition(query);
    const updatedSensor = await sensorsModel.updateSensorPositionById(parsedId, x, y);

    if (!updatedSensor) {
      const error = new Error('sensor not found');
      error.status = 404;
      throw error;
    }

    return updatedSensor;
  } catch (error) {
    throw error;
  }
};

const upsertSensorMqttStatus = async (sensorData) => {
  try {
    return await sensorsModel.upsertSensorStatus(
      sensorData.sensorId,
      sensorData.flame,
      sensorData.temperature,
      sensorData.status
    );
  } catch (error) {
    throw error;
  }
};

const recordSensorMqttAlert = async (sensorData) => {
  try {
    await sensorsModel.upsertSensorStatus(
      sensorData.sensorId,
      sensorData.flame,
      sensorData.temperature,
      sensorData.status
    );

    const sensorMeta = await sensorsModel.getSensorEventMeta(sensorData.sensorId);

    if (!sensorMeta) {
      const error = new Error('sensor not found');
      error.status = 404;
      throw error;
    }

    const event = await sensorsModel.insertFlameEvent(
      sensorData.sensorId,
      sensorMeta.description,
      sensorMeta.gateway_id,
      sensorMeta.floor_name,
      sensorData.flame,
      sensorData.temperature,
      sensorData.occurredAt
    );

    return {
      gatewayId: sensorData.gatewayId,
      sensorId: sensorData.sensorId,
      floorId: sensorMeta.floor_id,
      flame: sensorData.flame,
      temperature: sensorData.temperature,
      status: sensorData.status,
      occurredAt: sensorData.occurredAt.toISOString(),
      event,
    };
  } catch (error) {
    throw error;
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
  upsertSensorMqttStatus,
  recordSensorMqttAlert,
};
