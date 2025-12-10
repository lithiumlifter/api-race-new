const gpsService = require('../../services/gpsApiService');

exports.getDeviceInfo = async (req, res) => {
  try {
    const data = await gpsService.fetchDeviceInfo();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch device info' });
  }
};

exports.getDeviceHistoryData = async (req, res) => {
  try {
    const { device_name, start_time, end_time } = req.query;
    if (!device_name || !start_time || !end_time) {
      return res.status(400).json({ message: 'device_name, start_time, and end_time are required' });
    }
    const data = await gpsService.fetchDeviceHistoryData(device_name, start_time, end_time);
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch device history data' });
  }
};

exports.getLatestVehiclePosition = async (req, res) => {
  try {
    const data = await gpsService.fetchLatestVehiclePosition();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch latest vehicle position' });
  }
};
