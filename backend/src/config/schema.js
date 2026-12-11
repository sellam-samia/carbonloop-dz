const TABLES = [
  `CREATE TABLE IF NOT EXISTS sectors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS companies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    plant_name VARCHAR(150) NOT NULL,
    sector_id INT NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    gas_price_da DECIMAL(10,2) NOT NULL DEFAULT 12,
    elec_price_da DECIMAL(10,2) NOT NULL DEFAULT 5,
    preheater_temp INT NULL DEFAULT 350,
    cooler_temp INT NULL DEFAULT 300,
    moisture_pct DECIMAL(5,2) NULL DEFAULT 5,
    language ENUM('fr','ar') NOT NULL DEFAULT 'fr',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sector_id) REFERENCES sectors(id)
  )`,

  `CREATE TABLE IF NOT EXISTS imports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT NOT NULL,
    filename VARCHAR(255) NOT NULL,
    months_count INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
  )`,

  `CREATE TABLE IF NOT EXISTS monthly_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    import_id INT NOT NULL,
    month DATE NOT NULL,
    production_t DECIMAL(18,2) NOT NULL,
    clinker_t DECIMAL(18,2) NULL,
    gas_m3 DECIMAL(18,2) NOT NULL,
    electricity_kwh DECIMAL(18,2) NOT NULL,
    diesel_l DECIMAL(18,2) NOT NULL,
    UNIQUE KEY uq_import_month (import_id, month),
    FOREIGN KEY (import_id) REFERENCES imports(id) ON DELETE CASCADE
  )`,

  `CREATE TABLE IF NOT EXISTS analyses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    import_id INT NOT NULL,
    language ENUM('fr','ar') NOT NULL DEFAULT 'fr',
    status ENUM('RUNNING','DONE','FAILED') NOT NULL DEFAULT 'RUNNING',
    error_message VARCHAR(500) NULL,
    co2_total_12m DECIMAL(18,3) NULL,
    co2_process_12m DECIMAL(18,3) NULL,
    assumptions JSON NULL,
    actions JSON NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (import_id) REFERENCES imports(id) ON DELETE CASCADE
  )`,

  `CREATE TABLE IF NOT EXISTS emission_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    analysis_id INT NOT NULL,
    month DATE NOT NULL,
    gas_t DECIMAL(18,3) NOT NULL,
    electricity_t DECIMAL(18,3) NOT NULL,
    diesel_t DECIMAL(18,3) NOT NULL,
    process_t DECIMAL(18,3) NOT NULL DEFAULT 0,
    total_t DECIMAL(18,3) NOT NULL,
    FOREIGN KEY (analysis_id) REFERENCES analyses(id) ON DELETE CASCADE
  )`,

  `CREATE TABLE IF NOT EXISTS anomalies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    analysis_id INT NOT NULL,
    month DATE NOT NULL,
    source ENUM('GAS','ELECTRICITY') NOT NULL,
    source ENUM('GAS','ELECTRICITY') 
    expected DECIMAL(18,2) NOT NULL,
    actual DECIMAL(18,2) NOT NULL,
    excess_pct DECIMAL(8,2) NOT NULL,
    excess_cost_da DECIMAL(18,2) NOT NULL,
    excess_co2_t DECIMAL(18,3) NOT NULL,
    advice_text TEXT NULL,
    advice_source ENUM('LLM','TEMPLATE') NULL,
    FOREIGN KEY (analysis_id) REFERENCES analyses(id) ON DELETE CASCADE
  )`,

  `CREATE TABLE IF NOT EXISTS recommendations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    analysis_id INT NOT NULL,
    anomaly_id INT NULL,
    action_code VARCHAR(40) NOT NULL,
    action_name VARCHAR(150) NOT NULL,
    rank_position INT NOT NULL,
    co2_avoided_t DECIMAL(18,3) NOT NULL,
    savings_da_year DECIMAL(18,2) NOT NULL,
    investment_da DECIMAL(18,2) NOT NULL,
    payback_years DECIMAL(8,2) NULL,
    FOREIGN KEY (analysis_id) REFERENCES analyses(id) ON DELETE CASCADE,
    FOREIGN KEY (anomaly_id) REFERENCES anomalies(id) ON DELETE SET NULL
  )`,

  `CREATE TABLE IF NOT EXISTS heat_results (
    analysis_id INT PRIMARY KEY,
    kwh_per_t DECIMAL(10,2) NOT NULL,
    gwh_year DECIMAL(12,3) NOT NULL,
    power_mw DECIMAL(10,3) NOT NULL,
    co2_avoided_t DECIMAL(18,3) NOT NULL,
    savings_da_year DECIMAL(18,2) NOT NULL,
    invest_low_da DECIMAL(18,2) NOT NULL,
    invest_high_da DECIMAL(18,2) NOT NULL,
    payback_low DECIMAL(8,2) NULL,
    payback_high DECIMAL(8,2) NULL,
    FOREIGN KEY (analysis_id) REFERENCES analyses(id) ON DELETE CASCADE
  )`,

  `CREATE TABLE IF NOT EXISTS optimizations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    analysis_id INT NOT NULL,
    budget_da DECIMAL(18,2) NOT NULL,
    action_codes JSON NOT NULL,
    co2_avoided_t DECIMAL(18,3) NOT NULL,
    savings_da_year DECIMAL(18,2) NOT NULL,
    investment_da DECIMAL(18,2) NOT NULL,
    payback_years DECIMAL(8,2) NULL,
    combos_in_budget INT NULL,
    combos_total INT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (analysis_id) REFERENCES analyses(id) ON DELETE CASCADE
  )`,

  `CREATE TABLE IF NOT EXISTS simulations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    analysis_id INT NOT NULL,
    action_codes JSON NOT NULL,
    co2_before_t DECIMAL(18,3) NOT NULL,
    co2_after_t DECIMAL(18,3) NOT NULL,
    co2_avoided_t DECIMAL(18,3) NOT NULL,
    reduction_pct DECIMAL(8,2) NOT NULL,
    savings_da_year DECIMAL(18,2) NOT NULL,
    investment_da DECIMAL(18,2) NOT NULL,
    payback_years DECIMAL(8,2) NULL,
    in_report BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (analysis_id) REFERENCES analyses(id) ON DELETE CASCADE
  )`,
];

// Reference data, inserted only when its table is created for the first time.
const SEEDS = {
  sectors: `INSERT INTO sectors (code, name) VALUES
    ('cement', 'Cimenterie'),
    ('steel', 'Sidérurgie'),
    ('chemical', 'Industrie chimique'),
    ('food', 'Agroalimentaire')`,
};

module.exports = { TABLES, SEEDS };