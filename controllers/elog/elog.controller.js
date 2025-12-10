const elogService = require('../../services/elogsApiServices');

exports.getWaybill = async (req, res) => {
  try {
    const { msm } = req.query;
    if (!msm) {
      return res.status(400).json({ message: 'msm is required' });
    }
    const data = await elogService.fetchWaybill(msm);
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch waybill data' });
  }
};
