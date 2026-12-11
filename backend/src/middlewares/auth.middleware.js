const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/environment');
const companyModel = require('../models/company.model');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Sets req.company (the logged-in account, with its sector).
const authenticate = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError('Missing token', 401);

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret);
  } catch (err) {
    throw new AppError('Invalid or expired token', 401);
  }

  const company = await companyModel.findById(payload.sub);
  if (!company) throw new AppError('Account no longer exists', 401);

  req.company = company;
  next();
});

module.exports = { authenticate };