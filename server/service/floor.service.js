const floorModel = require('../model/floor.model');
const {
  parseFloorId,
  validateFloorName,
  validateImageFile,
  validateFloorOrderPayload,
} = require('../utils/validation.utils');

const floorImagePathPrefix = '/uploads/floors';

const getFloors = async () => {
  try {
    return await floorModel.getFloors();
  } catch (error) {
    throw error;
  }
};

const createFloor = async (floorData) => {
  try {
    const name = validateFloorName(floorData?.name);

    return await floorModel.createFloor(name);
  } catch (error) {
    throw error;
  }
};

const updateFloorName = async (id, query) => {
  try {
    const floorId = parseFloorId(id);
    const name = validateFloorName(query?.name);
    const updatedFloor = await floorModel.updateFloorName(floorId, name);

    if (!updatedFloor) {
      const error = new Error('floor not found');
      error.status = 404;
      throw error;
    }

    return updatedFloor;
  } catch (error) {
    throw error;
  }
};

const updateFloorOrders = async (orders) => {
  try {
    const validatedOrders = validateFloorOrderPayload(orders);
    const updatedCount = await floorModel.updateFloorOrders(validatedOrders);

    if (updatedCount !== validatedOrders.length) {
      const error = new Error('one or more floors were not found');
      error.status = 404;
      throw error;
    }

    return { message: 'order updated' };
  } catch (error) {
    throw error;
  }
};

const updateFloorImagePath = async (id, file) => {
  try {
    const floorId = parseFloorId(id);
    const filename = validateImageFile(file);
    const imagePath = `${floorImagePathPrefix}/${filename}`;
    const updatedFloor = await floorModel.updateFloorImagePath(floorId, imagePath);

    if (!updatedFloor) {
      const error = new Error('floor not found');
      error.status = 404;
      throw error;
    }

    return { image: updatedFloor.image };
  } catch (error) {
    throw error;
  }
};

const deleteFloorById = async (id) => {
  try {
    const floorId = parseFloorId(id);
    const deletedFloor = await floorModel.deleteFloorById(floorId);

    if (!deletedFloor) {
      const error = new Error('floor not found');
      error.status = 404;
      throw error;
    }

    return { message: 'floor deleted' };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getFloors,
  createFloor,
  updateFloorName,
  updateFloorOrders,
  updateFloorImagePath,
  deleteFloorById,
};
