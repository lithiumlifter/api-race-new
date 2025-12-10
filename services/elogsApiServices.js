const axios = require('axios');

async function fetchWaybill(msm) {
  const ELOG_BASE = process.env.ELOGS_API_BASE;
  const res = await axios.get(ELOG_BASE, {
    params: { msm }
  });
  return res.data;
}

module.exports = { fetchWaybill };
