const app = require('./app');
const { port } = require('./config/environment');
const { initDb } = require('./config/initDb');

async function start() {
  try {
    await initDb();
    app.listen(port, () => {
      console.log(`CARBONLOOP DZ API running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Cannot start the server:', err.message);
    process.exit(1);
  }
}

start();