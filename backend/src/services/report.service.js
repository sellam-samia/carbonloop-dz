const PDFDocument = require('pdfkit');
const { toCsv } = require('../utils/csv');

// pdfkit's built-in fonts are Latin only: no Arabic, no "₂".
const t = (s) => {
  const text = String(s ?? '').replace(/\s+/g, ' ');
  if (/[\u0600-\u06FF]/.test(text)) return '(texte arabe : voir l’application)';
  return text.replace(/CO₂/g, 'CO2').replace(/[^\u0020-\u00FF\u2018\u2019\u201C\u201D\u2013\u2014\u2026]/g, '');
};
const fmt = (n, d = 0) =>
  n == null ? '-' : Number(n).toLocaleString('en-US', { maximumFractionDigits: d }).replace(/,/g, ' ');
const fmtM = (n) => (n == null ? '-' : `${fmt(Number(n) / 1e6, 1)} M DA`);
const SOURCE = { GAS: 'Gaz', ELECTRICITY: 'Électricité' };

function streamPdf(a, company, res) {
  const doc = new PDFDocument({ size: 'A4', margin: 48 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="carbonloop-report-${a.id}.pdf"`);
  doc.pipe(res);

  const left = doc.page.margins.left;
  const W = doc.page.width - left * 2;
  const room = (need) => { if (doc.y > doc.page.height - need) doc.addPage(); };

  const h2 = (text) => {
    room(120);
    doc.moveDown(0.8).font('Helvetica-Bold').fontSize(13).fillColor('#1d6b48').text(t(text), left, doc.y);
    doc.moveDown(0.3).font('Helvetica').fontSize(10).fillColor('#222222');
  };
  const p = (text) => doc.font('Helvetica').fontSize(10).fillColor('#222222').text(t(text), left, doc.y, { width: W });

  const table = (headers, rows, widths) => {
    const draw = (cells, bold) => {
      room(70);
      const y = doc.y;
      let x = left;
      doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(9).fillColor('#222222');
      cells.forEach((c, i) => {
        doc.text(t(c), x, y, { width: widths[i] - 4, lineBreak: false, ellipsis: true });
        x += widths[i];
      });
      doc.x = left;
      doc.y = y + 14;
    };
    draw(headers, true);
    rows.forEach((r) => draw(r, false));
  };

  doc.font('Helvetica-Bold').fontSize(20).fillColor('#1d6b48').text('CarbonLoop DZ', left, doc.y);
  doc.font('Helvetica').fontSize(12).fillColor('#222222').text(t('Rapport d’analyse'));
  doc.moveDown(0.5);
  p(`${company.name} - ${company.plantName} - ${company.sector.name}`);
  p(`Fichier : ${a.import.filename} (${a.import.monthsCount} mois) - analysé le ${new Date(a.createdAt).toLocaleDateString('fr-FR')}`);

  // 1. CO2 by source and evolution
  h2('1. CO2 par source et évolution');
  p(`CO2 total (12 derniers mois) : ${fmt(a.co2Total12m)} t, dont procédé : ${a.processSharePct} %`);
  doc.moveDown(0.4);
  const years = {};
  a.monthly.forEach((m) => {
    const y = (years[m.month.slice(0, 4)] ||= { gas: 0, elec: 0, diesel: 0, process: 0, total: 0 });
    y.gas += m.gasT; y.elec += m.electricityT; y.diesel += m.dieselT; y.process += m.processT; y.total += m.totalT;
  });
  table(
    ['Année', 'Gaz (t)', 'Électricité (t)', 'Diesel (t)', 'Procédé (t)', 'Total (t)'],
    Object.entries(years).map(([y, v]) => [y, fmt(v.gas), fmt(v.elec), fmt(v.diesel), fmt(v.process), fmt(v.total)]),
    [60, 80, 90, 80, 90, 95]
  );

  // 2. Anomalies and advice
  h2(`2. Anomalies et conseil IA (${a.anomalies.length})`);
  if (a.anomalies.length === 0) p('Aucune anomalie détectée.');
  else {
    table(
      ['Mois', 'Source', 'Attendu', 'Réel', 'Excès', 'Alerte'],
      a.anomalies.map((x) => [x.month, SOURCE[x.source], fmt(x.expected), fmt(x.actual), `+${fmt(x.excessPct, 1)} %`, x.alertLabel || '-']),
      [60, 80, 80, 80, 70, 125]
    );
    a.anomalies.filter((x) => x.adviceText).forEach((x) => {
      doc.moveDown(0.4);
      p(`${x.month} (${SOURCE[x.source]}) : ${x.adviceText}`);
    });
  }

  // 3. Recommended actions and budget plan
  h2('3. Actions recommandées et plan sous budget');
  table(
    ['Action', 'CO2 évité (t)', 'Économies/an', 'Investissement', 'Retour (ans)'],
    a.recommendations.map((r) => [r.name, fmt(r.co2AvoidedT), fmtM(r.savingsDaYear), fmtM(r.investmentDa), fmt(r.paybackYears, 1)]),
    [150, 80, 85, 95, 85]
  );
  if (a.optimization) {
    const o = a.optimization;
    doc.moveDown(0.5);
    p(`Plan sous budget (${fmtM(o.budgetDa)}) : ${o.actionNames.join(' + ') || 'aucune combinaison'}`);
    p(`CO2 évité : ${fmt(o.co2AvoidedT)} t - Économies : ${fmtM(o.savingsDaYear)}/an - Investissement : ${fmtM(o.investmentDa)} - Retour : ${fmt(o.paybackYears, 1)} an(s)`);
  }

  // 4. Waste heat
  if (a.heat) {
    const h = a.heat;
    h2('4. Chaleur perdue (calcul physique)');
    p(`Électricité récupérable : ${fmt(h.gwhYear, 1)} GWh/an (${fmt(h.powerMw, 2)} MW) - CO2 évité : ${fmt(h.co2AvoidedT)} t/an`);
    p(`Économies : ${fmtM(h.savingsDaYear)}/an - Investissement : ${fmtM(h.investLowDa)} à ${fmtM(h.investHighDa)} - Retour : ${fmt(h.paybackLow, 1)} à ${fmt(h.paybackHigh, 1)} ans`);
  }

  // 5. Chosen simulation
  h2(`${a.heat ? '5' : '4'}. Simulation choisie`);
  if (!a.reportSimulation) p('Aucune simulation ajoutée au rapport.');
  else {
    const s = a.reportSimulation;
    p(`Actions : ${s.actionNames.join(', ')}`);
    p(`CO2 : ${fmt(s.co2BeforeT)} t -> ${fmt(s.co2AfterT)} t (évité : ${fmt(s.co2AvoidedT)} t, ${fmt(s.reductionPct, 1)} %)`);
    p(`Économies : ${fmtM(s.savingsDaYear)}/an - Investissement : ${fmtM(s.investmentDa)} - Retour : ${fmt(s.paybackYears, 1)} an(s)`);
  }

  // Hypotheses
  const as = a.assumptions;
  doc.moveDown(1);
  doc.font('Helvetica-Oblique').fontSize(9).fillColor('#8a5a00');
  doc.text(t(`Données simulées. Prix, gains et coûts : hypothèses à vérifier. Hypothèses utilisées : gaz ${as.gas_price_da} DA/m3, électricité ${as.elec_price_da} DA/kWh.`), left, doc.y, { width: W });
  doc.end();
}

function buildCsv(a) {
  return toCsv(
    ['month', 'gas_t', 'electricity_t', 'diesel_t', 'process_t', 'total_t', 'anomaly'],
    a.monthly.map((m) => [m.month, m.gasT, m.electricityT, m.dieselT, m.processT, m.totalT, m.isAnomaly ? 'yes' : 'no'])
  );
}

module.exports = { streamPdf, buildCsv };