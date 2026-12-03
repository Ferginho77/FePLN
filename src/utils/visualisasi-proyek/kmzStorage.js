
const DB_NAME = "GARIS_VisualisasiDB";
const DB_VERSION = 1;
const STORE_NAME = "kmzProjects";

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("Browser tidak mendukung IndexedDB."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: "projectId",
        });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(
        request.error ||
        new Error("Database penyimpanan gagal dibuka.")
      );
    };

    request.onblocked = () => {
      reject(
        new Error("Database sedang digunakan tab lain. Tutup tab GARIS lainnya.")
      );
    };
  });
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Menyimpan file KMZ asli beserta hasil parsing.
 * Satu proyek memiliki satu file KMZ aktif.
 * Upload ulang pada proyek yang sama akan mengganti data lama.
 */
export async function saveKmzProject(data) {
  if (!data?.projectId || !data?.file || !data?.features) {
    throw new Error("Data proyek KMZ tidak lengkap.");
  }

  const db = await openDatabase();

  try {
    const record = {
      projectId: data.projectId,
      projectName: data.projectName,
      category: data.category,

      fileName: data.file.name,
      fileSize: data.file.size,
      fileType: data.file.type || "application/vnd.google-earth.kmz",

      // Simpan file asli dalam bentuk Blob.
      fileBlob: data.file.slice(
        0,
        data.file.size,
        data.file.type || "application/vnd.google-earth.kmz"
      ),

      // Hasil parsing agar peta dapat langsung dipulihkan.
      features: data.features,
      summary: data.summary,

      savedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const transaction = db.transaction(
      STORE_NAME,
      "readwrite"
    );

    const store = transaction.objectStore(STORE_NAME);

    await requestToPromise(store.put(record));

    await new Promise((resolve, reject) => {
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });

    return record;
  } finally {
    db.close();
  }
}

/**
 * Mengambil seluruh proyek yang sudah tersimpan.
 */
export async function getAllKmzProjects() {
  const db = await openDatabase();

  try {
    const transaction = db.transaction(
      STORE_NAME,
      "readonly"
    );

    const store = transaction.objectStore(STORE_NAME);

    return await requestToPromise(store.getAll());
  } finally {
    db.close();
  }
}

/**
 * Mengambil satu data KMZ berdasarkan ID proyek.
 */
export async function getKmzProject(projectId) {
  const db = await openDatabase();

  try {
    const transaction = db.transaction(
      STORE_NAME,
      "readonly"
    );

    const store = transaction.objectStore(STORE_NAME);

    return await requestToPromise(
      store.get(projectId)
    );
  } finally {
    db.close();
  }
}

/**
 * Mengunduh kembali file KMZ asli.
 */
export async function downloadKmzProject(projectId) {
  const record = await getKmzProject(projectId);

  if (!record?.fileBlob) {
    throw new Error("File KMZ tidak ditemukan.");
  }

  const url = URL.createObjectURL(record.fileBlob);
  const link = document.createElement("a");

  link.href = url;
  link.download = record.fileName || "proyek.kmz";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

/**
 * Menghapus penyimpanan proyek tertentu.
 */
export async function deleteKmzProject(projectId) {
  const db = await openDatabase();

  try {
    const transaction = db.transaction(
      STORE_NAME,
      "readwrite"
    );

    const store = transaction.objectStore(STORE_NAME);

    await requestToPromise(store.delete(projectId));

    await new Promise((resolve, reject) => {
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}
