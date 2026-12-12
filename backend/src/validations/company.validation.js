const isText = (v, min) => typeof v === 'string' && v.trim().length >= min;
const isNum = (v, min, max) => v !== '' && v !== null && Number.isFinite(Number(v)) && Number(v) >= min && Number(v) <= max;

exports.update = (b) => {
  const errors = [];
  const keys = ['name', 'plantName', 'gasPriceDa', 'elecPriceDa', 'preheaterTemp', 'coolerTemp', 'moisturePct', 'language'];
  if (!keys.some((k) => b[k] !== undefined)) return ['nothing to update'];
  if (b.name !== undefined && !isText(b.name, 2)) errors.push('name must have at least 2 characters');
  if (b.plantName !== undefined && !isText(b.plantName, 2)) errors.push('plantName must have at least 2 characters');
  if (b.gasPriceDa !== undefined && !isNum(b.gasPriceDa, 0.01, 100000)) errors.push('gasPriceDa must be a positive number');
  if (b.elecPriceDa !== undefined && !isNum(b.elecPriceDa, 0.01, 100000)) errors.push('elecPriceDa must be a positive number');
  if (b.preheaterTemp !== undefined && !isNum(b.preheaterTemp, 0, 2000)) errors.push('preheaterTemp must be between 0 and 2000');
  if (b.coolerTemp !== undefined && !isNum(b.coolerTemp, 0, 2000)) errors.push('coolerTemp must be between 0 and 2000');
  if (b.moisturePct !== undefined && !isNum(b.moisturePct, 0, 100)) errors.push('moisturePct must be between 0 and 100');
  if (b.language !== undefined && !['fr', 'ar'].includes(b.language)) errors.push('language must be fr or ar');
  return errors;
};