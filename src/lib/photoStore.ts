/**
 * The Palate Journal's own photos (roadmap 1.4), kept in this browser's IndexedDB under the
 * entry's id: localStorage holds a few megabytes of text, a photo is hundreds of kilobytes.
 * A photo is shrunk before it is kept (1280 px on its long side, WebP or JPEG). It never leaves
 * the device: until accounts (1.2) there is no backup, and the journal says so.
 * Browser only: call from effects and event handlers.
 */
const DB = "garnish-journal";
const STORE = "photos";

let opening: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  if (opening) return opening;
  opening = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("no IndexedDB"));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  opening.catch(() => (opening = null));
  return opening;
}

function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then(
    (d) =>
      new Promise<T>((resolve, reject) => {
        const tx = d.transaction(STORE, mode);
        const req = work(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

export const putPhoto = (id: string, blob: Blob) => run("readwrite", (s) => s.put(blob, id)).then(() => undefined);
export const getPhoto = (id: string) => run<Blob | undefined>("readonly", (s) => s.get(id) as IDBRequest<Blob | undefined>).catch(() => undefined);
export const dropPhoto = (id: string) => run("readwrite", (s) => s.delete(id)).then(() => undefined, () => undefined);

/** A camera photo made small enough to keep: the long side at most `max` px. */
export async function shrinkPhoto(file: Blob, max = 1280): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions).catch(() => createImageBitmap(file));
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * k));
  const h = Math.max(1, Math.round(bmp.height * k));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  const as = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.82));
  // Safari before 17 writes PNG when asked for WebP: fall back to JPEG then
  const webp = await as("image/webp");
  if (webp && webp.type === "image/webp") return webp;
  const jpeg = await as("image/jpeg");
  if (!jpeg) throw new Error("the photo could not be read");
  return jpeg;
}
