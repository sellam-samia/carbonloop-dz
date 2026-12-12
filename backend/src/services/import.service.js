const fs = require('fs/promises');
const path = require('path');
const importModel = require('../models/import.model');
const withTransaction = require('../utils/transaction');
const { validateCsv } = require('../validations/import.validation');
const AppError = require('../utils/AppError');

async function createFromCsv(company, filename, text) {
  const { rows, errors } = validateCsv(text, company.sector.code);
  if (errors.length) {
    const shown = errors.slice(0, 8).join('; ');
    throw new AppError(errors.length > 8 ? `${shown}; and ${errors.length - 8} more` : shown, 400);
  }

  const importId = await withTransaction(async (conn) => {
    const id = await importModel.create(conn, {
      companyId: company.id,
      filename: filename.slice(0, 255),
      monthsCount: rows.length,
    });
    await importModel.insertMonths(conn, id, rows);
    return id;
  });

  return {
    id: importId,
    filename,
    monthsCount: rows.length,
    firstMonth: rows[0].month,
    lastMonth: rows[rows.length - 1].month,
    valid: true,
  };
}

async function createDemo(company) {
  const filename = `${company.sector.code}_demo.csv`;
  let text;
  try {
    text = await fs.readFile(path.join(__dirname, '../../data', filename), 'utf8');
  } catch {
    throw new AppError(`Demo file not available: put ${filename} in backend/data/`, 404);
  }
  return createFromCsv(company, filename, text);
}

module.exports = { createFromCsv, createDemo, listImports: (companyId) => importModel.listForCompany(companyId) };