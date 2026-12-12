const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isText = (v, min) => typeof v === 'string' && v.trim().length >= min;

exports.register = (b) => {
  const errors = [];
  if (!isText(b.companyName, 2)) errors.push('companyName is required (min 2 characters)');
  if (!isText(b.plantName, 2)) errors.push('plantName is required (min 2 characters)');
  if (!Number.isInteger(Number(b.sectorId)) || Number(b.sectorId) <= 0) errors.push('sectorId is required');
  if (!isText(b.email, 1) || !EMAIL_RE.test(b.email.trim())) errors.push('a valid email is required');
  if (typeof b.password !== 'string' || b.password.length < 8) errors.push('password must have at least 8 characters');
  if (b.confirmPassword !== undefined && b.confirmPassword !== b.password) errors.push('passwords do not match');
  return errors;
};

exports.login = (b) => {
  const errors = [];
  if (!isText(b.email, 1)) errors.push('email is required');
  if (typeof b.password !== 'string' || b.password === '') errors.push('password is required');
  return errors;
};