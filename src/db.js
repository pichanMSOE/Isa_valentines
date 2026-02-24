import { openDB } from 'idb'

const DB_NAME = 'valentines-db'
const STORE = 'images'
const VERSION = 1

function getDB() {
  return openDB(DB_NAME, VERSION, {
    upgrade(db) {
      db.createObjectStore(STORE, { keyPath: 'id' })
    },
  })
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const MAX_NAME_LEN = 255

function validateRecord(r) {
  if (!r || typeof r !== 'object') return false
  if (typeof r.id !== 'string' || !UUID_RE.test(r.id)) return false
  if (!(r.blob instanceof Blob) || !r.blob.type.startsWith('image/')) return false
  return true
}

export async function loadImages() {
  const db = await getDB()
  const records = await db.getAll(STORE)
  return records
    .filter(validateRecord)
    .map(r => ({
      id: r.id,
      // Clamp rotation to a safe numeric range; default to 0 if invalid
      rotation: typeof r.rotation === 'number' && isFinite(r.rotation)
        ? Math.max(-20, Math.min(20, r.rotation))
        : 0,
      // Sanitize and truncate the stored name
      name: typeof r.name === 'string'
        ? r.name.replace(/[^\w.\-\s]/g, '').slice(0, MAX_NAME_LEN)
        : 'image',
      url: URL.createObjectURL(r.blob),
    }))
}

export async function saveImage({ id, name, rotation, url }) {
  const db = await getDB()
  // Convert the object URL back to a blob to persist it
  const blob = await fetch(url).then(r => r.blob())
  await db.put(STORE, { id, name, rotation, blob })
}

export async function deleteImage(id) {
  const db = await getDB()
  await db.delete(STORE, id)
}
