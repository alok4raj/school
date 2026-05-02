class ApiResponse {
  static success(res, data, statusCode = 200, meta = {}) {
    const response = { success: true, data };
    if (meta.total !== undefined) response.total = meta.total;
    if (meta.page !== undefined) response.page = meta.page;
    if (meta.limit !== undefined) response.limit = meta.limit;
    if (meta.pages !== undefined) response.pages = meta.pages;
    return res.status(statusCode).json(response);
  }

  static created(res, data) {
    return res.status(201).json({ success: true, data });
  }

  static error(res, message, statusCode = 500) {
    return res.status(statusCode).json({ success: false, message });
  }

  static notFound(res, resource = 'Resource') {
    return res.status(404).json({ success: false, message: `${resource} not found` });
  }

  static unauthorized(res, message = 'Not authorized') {
    return res.status(401).json({ success: false, message });
  }

  static forbidden(res, message = 'Admin access required') {
    return res.status(403).json({ success: false, message });
  }

  static validationError(res, message) {
    return res.status(400).json({ success: false, message });
  }
}

module.exports = ApiResponse;
