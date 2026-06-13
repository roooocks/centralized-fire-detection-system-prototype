const isNotEmpty = (value) =>
  value !== undefined &&
  value !== null &&
  value.toString().trim() !== '';

const isString = (value) => typeof value === 'string';

const validateLoginInput = ({ id, password }) => {
  if (!isString(id) || !isNotEmpty(id)) {
    const error = new Error('id is required');
    error.status = 400;
    throw error;
  }

  if (!isString(password) || !isNotEmpty(password)) {
    const error = new Error('password is required');
    error.status = 400;
    throw error;
  }
};

const parseFloorId = (id) => {
  const parsedId = Number(id);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    const error = new Error('id must be a positive integer');
    error.status = 400;
    throw error;
  }

  return parsedId;
};

const validateFloorName = (name) => {
  if (!isString(name) || !isNotEmpty(name)) {
    const error = new Error('name is required');
    error.status = 400;
    throw error;
  }

  return name.trim();
};

const validateImagePath = (imagePath) => {
  if (!isString(imagePath) || !isNotEmpty(imagePath)) {
    const error = new Error('imagePath is required');
    error.status = 400;
    throw error;
  }

  return imagePath.trim();
};

const validateImageFile = (file) => {
  if (!file) {
    const error = new Error('image is required');
    error.status = 400;
    throw error;
  }

  if (!isString(file.filename) || !isNotEmpty(file.filename)) {
    const error = new Error('uploaded image filename is invalid');
    error.status = 400;
    throw error;
  }

  return file.filename.trim();
};

const validateFloorOrderPayload = (orders) => {
  if (!Array.isArray(orders) || orders.length === 0) {
    const error = new Error('order list is required');
    error.status = 400;
    throw error;
  }

  return orders.map((order) => {
    const parsedId = Number(order?.id);
    const parsedOrderIndex = Number(order?.order_index);

    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      const error = new Error('each id must be a positive integer');
      error.status = 400;
      throw error;
    }

    if (!Number.isInteger(parsedOrderIndex) || parsedOrderIndex <= 0) {
      const error = new Error('each order_index must be a positive integer');
      error.status = 400;
      throw error;
    }

    return {
      id: parsedId,
      order_index: parsedOrderIndex,
    };
  });
};

const validateSensorUpsertInput = (sensorData) => {
  const {
    sensor_id: sensorId,
    description = null,
    floor,
    gateway_id: gatewayId,
    x = 0,
    y = 0,
  } = sensorData ?? {};

  if (!isString(sensorId) || !isNotEmpty(sensorId)) {
    const error = new Error('sensor_id is required');
    error.status = 400;
    throw error;
  }

  const parsedFloor = Number(floor);

  if (!Number.isInteger(parsedFloor) || parsedFloor <= 0) {
    const error = new Error('floor is required and must be a positive integer');
    error.status = 400;
    throw error;
  }

  if (!isString(gatewayId) || !isNotEmpty(gatewayId)) {
    const error = new Error('gateway_id is required');
    error.status = 400;
    throw error;
  }

  const parsedX = Number(x);
  const parsedY = Number(y);

  if (!Number.isFinite(parsedX) || !Number.isFinite(parsedY)) {
    const error = new Error('x and y must be numbers');
    error.status = 400;
    throw error;
  }

  return {
    sensorId: sensorId.trim(),
    description:
      description === null || description === undefined
        ? null
        : description.toString().trim(),
    floor: parsedFloor,
    gatewayId: gatewayId.trim(),
    x: parsedX,
    y: parsedY,
  };
};

const validateSensorStatusFilters = (query) => {
  const { floor_id, status, desc } = query ?? {};
  const filters = {};
  const statusList = ['active', 'suspect', 'alert', 'disconnect'];

  if (isNotEmpty(floor_id)) {
    const parsedFloor = Number(floor_id);

    if (!Number.isInteger(parsedFloor) || parsedFloor <= 0) {
      const error = new Error('floor_id must be a positive integer');
      error.status = 400;
      throw error;
    }

    filters.floor_id = parsedFloor;
  }

  if (isNotEmpty(status)) {
    if (!statusList.includes(status)) {
      const error = new Error('status is invalid');
      error.status = 400;
      throw error;
    }

    filters.status = status;
  }

  if (isNotEmpty(desc)) {
    filters.desc = desc.trim();
  }

  return filters;
};

const validateSensorDetectFilters = (query) => {
  const { floor_id, detected_at: detectedAt, desc } = query ?? {};
  const filters = {};

  if (isNotEmpty(floor_id)) {
    if (!isString(floor_id)) {
      const error = new Error('floor_id must be a floor name');
      error.status = 400;
      throw error;
    }

    filters.floor_id = floor_id.trim();
  }

  if (isNotEmpty(detectedAt)) {
    filters.detectedAt = detectedAt;
  }

  if (isNotEmpty(desc)) {
    filters.desc = desc.trim();
  }

  return filters;
};

const parseSensorId = (id) => {
  const parsedId = Number(id);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    const error = new Error('id must be a positive integer');
    error.status = 400;
    throw error;
  }

  return parsedId;
};

const validateSensorName = (name) => {
  if (!isString(name) || !isNotEmpty(name)) {
    const error = new Error('name is required');
    error.status = 400;
    throw error;
  }

  return name.trim();
};

const validateSensorPosition = (query) => {
  const parsedX = Number(query?.x);
  const parsedY = Number(query?.y);

  if (!Number.isFinite(parsedX) || !Number.isFinite(parsedY)) {
    const error = new Error('x and y are required and must be numbers');
    error.status = 400;
    throw error;
  }

  return {
    x: parsedX,
    y: parsedY,
  };
};

module.exports = {
  isNotEmpty,
  isString,
  parseFloorId,
  validateFloorName,
  validateImagePath,
  validateImageFile,
  validateFloorOrderPayload,
  validateLoginInput,
  validateSensorUpsertInput,
  validateSensorStatusFilters,
  validateSensorDetectFilters,
  parseSensorId,
  validateSensorName,
  validateSensorPosition,
};
