const fetch = require('node-fetch');

module.exports = async (req, res) => {
  const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;
  res.setHeader('Cache-Control', 'no-store');
  if (!GOOGLE_SCRIPT_URL) {
    return res.status(503).json({ error: "Attendance service is not configured" });
  }

  const queryParams = new URLSearchParams(req.query).toString();

  try {
    const googleResponse = await fetch(`${GOOGLE_SCRIPT_URL}?${queryParams}`);
    const data = await googleResponse.json();

    res.status(200).json(data);
  } catch {
    res.status(500).json({ error: "Failed to connect to Google" });
  }
};
