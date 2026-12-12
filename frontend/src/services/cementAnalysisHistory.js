const DATABASE = 'carbonloop-cement-analyses';
const STORE = 'analyses';
const VERSION = 1;

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, VERSION);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open analysis history'));
  });
}

async function runRequest(mode, createRequest) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE, mode);
    const request = createRequest(transaction.objectStore(STORE));
    transaction.oncomplete = () => {
      resolve(request.result);
      database.close();
    };
    transaction.onerror = () => {
      reject(transaction.error || new Error('Could not access analysis history'));
      database.close();
    };
    transaction.onabort = () => {
      reject(transaction.error || new Error('Analysis history request was cancelled'));
      database.close();
    };
  });
}

export async function saveCementAnalysis(analysis) {
  const record = {
    ...analysis,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  await runRequest('readwrite', (store) => store.put(record));
  return record.id;
}

export function getCementAnalysis(id) {
  return runRequest('readonly', (store) => store.get(id));
}

export async function listCementAnalyses() {
  const records = await runRequest('readonly', (store) => store.getAll());
  return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
