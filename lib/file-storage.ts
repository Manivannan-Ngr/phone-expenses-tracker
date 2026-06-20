/**
 * File System Access API helpers for reading/writing a real .xlsx file on
 * the user's device. Supported on desktop Chromium browsers (Chrome/Edge).
 * On unsupported browsers (Firefox, Safari, most mobile) every method here
 * degrades gracefully and `isFileSystemSupported()` returns false.
 *
 * The picked file handle is persisted in IndexedDB so the app can silently
 * reconnect to the same file the next time it opens.
 */

const DB_NAME = "expenses-fs"
const STORE_NAME = "handles"
const HANDLE_KEY = "excel-file"

export function isFileSystemSupported(): boolean {
  return typeof window !== "undefined" && "showSaveFilePicker" in window && "showOpenFilePicker" in window
}

/* ---------- IndexedDB handle persistence ---------- */

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly")
    const req = tx.objectStore(STORE_NAME).get(key)
    req.onsuccess = () => resolve(req.result as T | undefined)
    req.onerror = () => reject(req.error)
  })
}

async function idbSet(key: string, value: unknown): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    tx.objectStore(STORE_NAME).put(value, key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function idbDelete(key: string): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    tx.objectStore(STORE_NAME).delete(key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

/* ---------- Public API ---------- */

export async function getSavedHandle(): Promise<FileSystemFileHandle | null> {
  if (!isFileSystemSupported()) return null
  try {
    const handle = await idbGet<FileSystemFileHandle>(HANDLE_KEY)
    return handle ?? null
  } catch {
    return null
  }
}

export async function clearSavedHandle(): Promise<void> {
  try {
    await idbDelete(HANDLE_KEY)
  } catch {
    // ignore
  }
}

/** Verify (and if needed request) read/write permission on a handle. */
export async function ensurePermission(
  handle: FileSystemFileHandle,
  mode: "read" | "readwrite" = "readwrite",
): Promise<boolean> {
  // @ts-expect-error - queryPermission is not in all TS lib versions
  const query = (await handle.queryPermission?.({ mode })) as PermissionState | undefined
  if (query === "granted") return true
  // @ts-expect-error - requestPermission is not in all TS lib versions
  const req = (await handle.requestPermission?.({ mode })) as PermissionState | undefined
  return req === "granted"
}

/**
 * Prompt the user to choose (or create) an .xlsx file, persist the handle,
 * and return it. Returns null if the user cancels or it's unsupported.
 */
export async function pickExcelFile(): Promise<FileSystemFileHandle | null> {
  if (!isFileSystemSupported()) return null
  try {
    // @ts-expect-error - showSaveFilePicker typing varies by lib version
    const handle: FileSystemFileHandle = await window.showSaveFilePicker({
      suggestedName: "expenses.xlsx",
      types: [
        {
          description: "Excel Workbook",
          accept: {
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
          },
        },
      ],
    })
    await idbSet(HANDLE_KEY, handle)
    return handle
  } catch {
    // user cancelled
    return null
  }
}

/** Read a handle's contents into an ArrayBuffer. Returns null if empty/missing. */
export async function readHandle(handle: FileSystemFileHandle): Promise<ArrayBuffer | null> {
  try {
    const file = await handle.getFile()
    if (file.size === 0) return null
    return await file.arrayBuffer()
  } catch {
    return null
  }
}

/** Write an ArrayBuffer to a handle. Returns true on success. */
export async function writeHandle(handle: FileSystemFileHandle, buffer: ArrayBuffer): Promise<boolean> {
  try {
    const writable = await handle.createWritable()
    await writable.write(buffer)
    await writable.close()
    return true
  } catch {
    return false
  }
}
