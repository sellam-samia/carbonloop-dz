const AppError = require('../utils/AppError');

// check(body) returns an array of error messages. Empty array = valid.
module.exports = (check) => (req, res, next) => {
  const errors = check(req.body || {});
  if (errors.length > 0) return next(new AppError(errors.join('; '), 400));
  next();
};