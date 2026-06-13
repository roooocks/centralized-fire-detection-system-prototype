const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { parseFloorId } = require('./validation.utils');

const uploadDir = path.join(__dirname, '..', 'uploads', 'floors');

fs.mkdirSync(uploadDir, { recursive: true });

const getImageExtension = (file) => {
  const extensionByMimeType = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
  };

  return extensionByMimeType[file.mimetype] || path.extname(file.originalname);
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      parseFloorId(req.params.id);
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    try {
      const floorId = parseFloorId(req.params.id);
      const extension = getImageExtension(file).toLowerCase();
      cb(null, `floor-${floorId}${extension}`);
    } catch (error) {
      cb(error);
    }
  },
});

const fileFilter = (req, file, cb) => {
  if (!file.mimetype.startsWith('image/')) {
    const error = new Error('image file is required');
    error.status = 400;
    cb(error);
    return;
  }

  cb(null, true);
};

const uploadFloorImage = multer({
  storage,
  fileFilter,
  limits: {
    files: 1,
    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = {
  uploadFloorImage,
};
