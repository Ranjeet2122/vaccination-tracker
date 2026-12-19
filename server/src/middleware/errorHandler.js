export default function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = error.status || 500;
  if (status >= 500) console.error(error.name);
  const message = status >= 500 ? 'Server error' : error.message;
  return res.status(status).json({ success: false, message });
}
