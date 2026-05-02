const ApiResponse = require('../utils/ApiResponse');

const admin = (req, res, next) => {
  if (!req.user) {
    return ApiResponse.unauthorized(res, 'Not authorized');
  }

  if (req.user.role !== 'admin') {
    return ApiResponse.forbidden(res, 'Admin access required for this operation');
  }

  next();
};

module.exports = admin;
