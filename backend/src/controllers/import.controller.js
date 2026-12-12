const importService = require('../services/import.service');
const analysisService = require('../services/analysis.service');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

exports.upload = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('CSV file is required (form field "file")', 400);
  if (!/\.csv$/i.test(req.file.originalname)) throw new AppError('Only .csv files are accepted', 400);
  const text = req.file.buffer.toString('utf8');
  res.status(201).json(await importService.createFromCsv(req.company, req.file.originalname, text));
});

exports.demo = asyncHandler(async (req, res) => {
  res.status(201).json(await importService.createDemo(req.company));
});

exports.list = asyncHandler(async (req, res) => {
  res.json(await importService.listImports(req.company.id));
});

exports.analyze = asyncHandler(async (req, res) => {
  res.status(201).json(await analysisService.runAnalysis(req.company, req.params.id));
});