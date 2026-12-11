const analysisService = require('../services/analysis.service');
const reportService = require('../services/report.service');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

exports.get = asyncHandler(async (req, res) => {
  res.json(await analysisService.getAnalysis(req.company, req.params.id));
});

exports.optimize = asyncHandler(async (req, res) => {
  res.json(await analysisService.optimize(req.company, req.params.id, req.body || {}));
});

exports.simulate = asyncHandler(async (req, res) => {
  res.status(201).json(await analysisService.simulate(req.company, req.params.id, req.body || {}));
});

exports.setInReport = asyncHandler(async (req, res) => {
  res.json(await analysisService.setInReport(req.company, req.params.id, req.body || {}));
});

async function finished(req) {
  const a = await analysisService.getAnalysis(req.company, req.params.id);
  if (a.status !== 'DONE') throw new AppError('Analysis is not finished', 409);
  return a;
}

exports.reportPdf = asyncHandler(async (req, res) => {
  reportService.streamPdf(await finished(req), req.company, res);
});

exports.exportCsv = asyncHandler(async (req, res) => {
  const a = await finished(req);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="carbonloop-analysis-${a.id}.csv"`);
  res.send(reportService.buildCsv(a));
});