import { apiRequest } from "./api";

const DATABASE = 'carbonloop-cement-analyses';
const STORE = 'analyses';
const VERSION = 1;

async function getOwnerId() {
  const company = await apiRequest('/auth/me');
  if (company?.id === undefined || company.id === null) {
    throw new Error('Could not identify the signed-in account');
  }
  return String(company.id);
}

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
  const ownerId = await getOwnerId();
  const record = {
    ...analysis,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ownerId,
    createdAt: new Date().toISOString(),
  };
  await runRequest('readwrite', (store) => store.put(record));
  return record.id;
}

export async function getCementAnalysis(id) {
  const ownerId = await getOwnerId();
  const record = await runRequest('readonly', (store) => store.get(id));
  return record?.ownerId === ownerId ? record : undefined;
}

export async function listCementAnalyses() {
  const ownerId = await getOwnerId();
  const records = await runRequest('readonly', (store) => store.getAll());
  return records
    .filter((record) => record.ownerId === ownerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
