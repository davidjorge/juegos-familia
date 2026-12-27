import type { GameStorage, Profile, StickerApi } from '../types';

const DB_NAME = 'juegos-familia';
const PROFILES = 'profiles';
/**
 * Documentos por llave:
 *   "<perfil>:<juego>"   progreso del perfil en un juego
 *   "<perfil>:@album"    calcomanías del perfil
 *   "@shared:<juego>"    documento del juego común a todos los perfiles
 */
const PROGRESS = 'progress';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(PROFILES, { keyPath: 'id' });
      req.result.createObjectStore(PROGRESS);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function run<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function listProfiles(): Promise<Profile[]> {
  const all = await run<Profile[]>(PROFILES, 'readonly', (s) => s.getAll());
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function saveProfile(profile: Profile): Promise<void> {
  await run(PROFILES, 'readwrite', (s) => s.put(profile));
}

/** Borra el perfil, su progreso en todos los juegos y su álbum. */
export async function deleteProfile(id: string): Promise<void> {
  await run(PROFILES, 'readwrite', (s) => s.delete(id));
  await run(PROGRESS, 'readwrite', (s) => s.delete(IDBKeyRange.bound(`${id}:`, `${id}:\uffff`)));
}

function docStorage(key: string): GameStorage {
  return {
    async load<T>(fallback: T) {
      const value = await run<T | undefined>(PROGRESS, 'readonly', (s) => s.get(key));
      return value ?? fallback;
    },
    async save<T>(data: T) {
      await run(PROGRESS, 'readwrite', (s) => s.put(data, key));
    },
  };
}

export const gameStorage = (profileId: string, gameId: string) => docStorage(`${profileId}:${gameId}`);
export const sharedStorage = (gameId: string) => docStorage(`@shared:${gameId}`);

export function stickerApi(profileId: string): StickerApi {
  const doc = docStorage(`${profileId}:@album`);
  const owned = async () => (await doc.load<{ ids: string[] }>({ ids: [] })).ids;
  return {
    owned,
    async award(id) {
      const ids = await owned();
      if (ids.includes(id)) return false;
      await doc.save({ ids: [...ids, id] });
      return true;
    },
  };
}

// ---------- Respaldo ----------

export interface Backup {
  app: 'juegos-familia';
  v: 1;
  exportedAt: string;
  profiles: Profile[];
  /** Pares [llave, documento]. */
  docs: [string, unknown][];
}

export async function exportAll(): Promise<Backup> {
  const profiles = await listProfiles();
  const keys = await run<IDBValidKey[]>(PROGRESS, 'readonly', (s) => s.getAllKeys());
  const values = await run<unknown[]>(PROGRESS, 'readonly', (s) => s.getAll());
  return {
    app: 'juegos-familia',
    v: 1,
    exportedAt: new Date().toISOString(),
    profiles,
    docs: keys.map((k, i) => [String(k), values[i]]),
  };
}

export function isBackup(data: unknown): data is Backup {
  const b = data as Backup;
  return (
    !!b && b.app === 'juegos-familia' && b.v === 1 && Array.isArray(b.profiles) && Array.isArray(b.docs) &&
    b.profiles.every((p) => typeof p?.id === 'string' && typeof p?.name === 'string') &&
    b.docs.every((d) => Array.isArray(d) && typeof d[0] === 'string')
  );
}

/** Reemplaza todo lo guardado por el contenido del respaldo. */
export async function importAll(backup: Backup): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([PROFILES, PROGRESS], 'readwrite');
    const profiles = tx.objectStore(PROFILES), docs = tx.objectStore(PROGRESS);
    profiles.clear();
    docs.clear();
    for (const p of backup.profiles) profiles.put(p);
    for (const [key, value] of backup.docs) docs.put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

/** Pide al navegador no borrar los datos por falta de espacio. */
export function requestPersistence(): void {
  navigator.storage?.persist?.().catch(() => {});
}
