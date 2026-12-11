function sendSuccess(res, data, statusCode = 200) {
  return res.status(statusCode).json({ success: true, data });
}

function sendError(res, statusCode, code, message, details = null) {
  return res.status(statusCode).json({ success: false, error: { code, message, details } });
}

module.exports = { sendSuccess, sendError };
