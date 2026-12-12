const companyModel = require('../models/company.model');
const sectorModel = require('../models/sector.model');

const FIELDS = ['name', 'plantName', 'gasPriceDa', 'elecPriceDa', 'preheaterTemp', 'coolerTemp', 'moisturePct', 'language'];
const TEXT = ['name', 'plantName', 'language'];

async function updateCompany(companyId, body) {
  const fields = {};
  for (const key of FIELDS) {
    if (body[key] === undefined) continue;
    fields[key] = TEXT.includes(key) ? String(body[key]).trim() : Number(body[key]);
  }
  await companyModel.updateSettings(companyId, fields);
  return companyModel.findById(companyId);
}

module.exports = {
  getCompany: (id) => companyModel.findById(id),
  updateCompany,
  listSectors: () => sectorModel.list(),
};