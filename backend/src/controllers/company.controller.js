const companyService = require('../services/company.service');
const asyncHandler = require('../utils/asyncHandler');

exports.get = (req, res) => res.json(req.company);

exports.update = asyncHandler(async (req, res) => {
  res.json(await companyService.updateCompany(req.company.id, req.body || {}));
});

exports.listSectors = asyncHandler(async (req, res) => {
  res.json(await companyService.listSectors());
});