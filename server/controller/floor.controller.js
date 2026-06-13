const floorService = require('../service/floor.service');

const getFloors = async (req, res, next) => {
  try {
    const floors = await floorService.getFloors();
    res.status(200).json(floors);
  } catch (error) {
    next(error);
  }
};

const createFloor = async (req, res, next) => {
  try {
    const floor = await floorService.createFloor(req.body);
    res.status(201).json(floor);
  } catch (error) {
    next(error);
  }
};

const updateFloorName = async (req, res, next) => {
  try {
    const floor = await floorService.updateFloorName(req.params.id, req.query);
    res.status(200).json(floor);
  } catch (error) {
    next(error);
  }
};

const updateFloorOrders = async (req, res, next) => {
  try {
    const result = await floorService.updateFloorOrders(req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const updateFloorImagePath = async (req, res, next) => {
  try {
    const result = await floorService.updateFloorImagePath(req.params.id, req.file);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const deleteFloorById = async (req, res, next) => {
  try {
    const result = await floorService.deleteFloorById(req.params.id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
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
