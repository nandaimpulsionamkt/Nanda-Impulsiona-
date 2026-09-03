// Persistência local dos clientes.
//
// Usa IndexedDB (capacidade de dezenas/centenas de MB) para aguentar as
// imagens em base64 dos posts — o localStorage (~5MB) estourava e as
// imagens não eram salvas, então não apareciam para o cliente.
// Mantém fallback para localStorage quando o IndexedDB não está disponível.

import { Client } from '../types';

const DB_NAME = 'impulsiona';
const STORE = 'kv';
const CLIENTS_KEY = 'clients';
export const LEGACY_LOCALSTORAGE_KEY = 'impulsiona.clients';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDB(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise(resolve => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function idbGet<T>(key: string): Promise<T | null> {
  return openDB().then(db => {
    if (!db) return null;
    return new Promise<T | null>(resolve => {
      try {
        const tx = db.transaction(STORE, 'readonly');
        const req = tx.objectStore(STORE).get(key);
        req.onsuccess = () => resolve((req.result as T) ?? null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  });
}

function idbSet(key: string, value: unknown): Promise<boolean> {
  return openDB().then(db => {
    if (!db) return false;
    return new Promise<boolean>(resolve => {
      try {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(value, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
        tx.onabort = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  });
}

function readLegacyLocalStorage(): Client[] | null {
  try {
    const raw = localStorage.getItem(LEGACY_LOCALSTORAGE_KEY);
    return raw ? (JSON.parse(raw) as Client[]) : null;
  } catch {
    return null;
  }
}

// Carrega os clientes. Migra automaticamente dados antigos do localStorage
// para o IndexedDB na primeira execução.
export async function loadClients(): Promise<Client[]> {
  const fromIdb = await idbGet<Client[]>(CLIENTS_KEY);
  if (fromIdb && Array.isArray(fromIdb)) return fromIdb;

  const legacy = readLegacyLocalStorage();
  if (legacy && legacy.length) {
    await idbSet(CLIENTS_KEY, legacy); // migra
    return legacy;
  }
  return [];
}

// Salva os clientes. Tenta IndexedDB; se falhar, tenta localStorage
// (pode estourar cota com imagens grandes) e retorna se conseguiu.
export async function saveClients(clients: Client[]): Promise<boolean> {
  const ok = await idbSet(CLIENTS_KEY, clients);
  if (ok) return true;
  try {
    localStorage.setItem(LEGACY_LOCALSTORAGE_KEY, JSON.stringify(clients));
    return true;
  } catch {
    return false;
  }
}
