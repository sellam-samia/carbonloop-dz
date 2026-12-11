const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../config/environment');
const companyModel = require('../models/company.model');
const sectorModel = require('../models/sector.model');
const AppError = require('../utils/AppError');

const signToken = (companyId) => jwt.sign({ sub: companyId }, jwtSecret, { expiresIn: jwtExpiresIn });

async function register({ companyName, plantName, sectorId, email, password }) {
  const sector = await sectorModel.findById(Number(sectorId));
  if (!sector) throw new AppError('Unknown sector', 400);

  const cleanEmail = email.trim().toLowerCase();
  if (await companyModel.findCredentials(cleanEmail)) throw new AppError('Email already registered', 409);

  const passwordHash = await bcrypt.hash(password, 10);
  let id;
  try {
    id = await companyModel.create({
      name: companyName.trim(),
      plantName: plantName.trim(),
      sectorId: sector.id,
      email: cleanEmail,
      passwordHash,
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw new AppError('Email already registered', 409);
    throw err;
  }

  return { company: await companyModel.findById(id), token: signToken(id) };
}

async function login({ email, password }) {
  const found = await companyModel.findCredentials(email.trim().toLowerCase());
  const ok = found && (await bcrypt.compare(password, found.passwordHash));
  if (!ok) throw new AppError('Invalid email or password', 401);
  return { company: await companyModel.findById(found.id), token: signToken(found.id) };
}

module.exports = { register, login };