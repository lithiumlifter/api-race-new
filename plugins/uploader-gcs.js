const multer = require('multer');
const { uploadFileToGCS } = require('../config/googleCloudStorage');

const memoryUpload = multer({ storage: multer.memoryStorage() });

const uploader = {};

uploader.addPhotoDarurat = [
  memoryUpload.single('foto'),
  async (req, res, next) => {
    if (!req.file) {
      // return res.status(400).json({ status: 'error', error: 'No file provided' });
      return next();
    }
    try {
      const url = await uploadFileToGCS(req.file, 'DaruratPhotos', 'DaruratPhoto', 'public/assets/darurat');
      req.file.gcsUrl = url;
      next();
    } catch (err) {
      next(err);
    }
  }
];

uploader.addPhotoDriver = [
  memoryUpload.single('cover'),
  async (req, res, next) => {
    if (!req.file) {
      // return res.status(400).json({ status: 'error', error: 'No file provided' });
      return next();
    }
    try {
      const url = await uploadFileToGCS(req.file, 'Driver', 'Driver', 'public/assets/Driver');
      req.file.gcsUrl = url;
      next();
    } catch (err) {
      next(err);
    }
  }
];

uploader.addPhotoVehicle = [
  memoryUpload.single('cover'),
  async (req, res, next) => {
    if (!req.file) {
      // return res.status(400).json({ status: 'error', error: 'No file provided' });
      return next();
    }
    try {
      const url = await uploadFileToGCS(req.file, 'vehicle', 'vehicle', 'public/assets/vehicle');
      req.file.gcsUrl = url;
      next();
    } catch (err) {
      next(err);
    }
  }
];

uploader.addPhotoAbsen = [
  memoryUpload.single('cover'),
  async (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({ status: 'error', error: 'No file provided' });
    }
    try {
      const url = await uploadFileToGCS(req.file, 'absen', 'absen', 'public/assets/absen');
      req.file.gcsUrl = url;
      next();
    } catch (err) {
      next(err);
    }
  }
];

uploader.addPhotoBanner = [
  memoryUpload.single('cover'),
  async (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({ status: 'error', error: 'No file provided' });
    }
    try {
      const url = await uploadFileToGCS(req.file, 'banner', 'banner', 'public/assets/banner');
      req.file.gcsUrl = url;
      next();
    } catch (err) {
      next(err);
    }
  }
];

uploader.addPhotoApproved = [
  memoryUpload.single('cover'),
  async (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({ status: 'error', error: 'No file provided' });
    }
    try {
      const url = await uploadFileToGCS(req.file, 'approvedOrder', 'approvedOrder', 'public/assets/approvedOrder');
      req.file.gcsUrl = url;
      next();
    } catch (err) {
      next(err);
    }
  }
];

module.exports = uploader;
