const allowed = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const idPattern = /^[a-zA-Z0-9-]{1,80}$/;

export function workingQuestions(input, count) {
  const numbers = new Set();
  for (const token of input.split(",")) {
    const match = token.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if (!match) throw new Error("Enter question numbers or ranges, such as 2, 5–8.");
    const low = Number(match[1]), high = Number(match[2] ?? match[1]);
    if (low < 1 || high > count || low > high) throw new Error("Use question numbers from 1 to " + count + ".");
    for (let number = low; number <= high; number++) numbers.add(number);
  }
  return [...numbers].sort((a, b) => a - b);
}

function contentType(bytes) {
  const ascii = String.fromCharCode(...bytes);
  if (ascii.startsWith("%PDF-")) return "application/pdf";
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "image/jpeg";
  if (ascii.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") return "image/webp";
  return "";
}

async function typedFile(file) {
  if (!file.size) throw new Error("Choose a nonempty file.");
  const type = contentType(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
  if (!type) throw new Error("Choose a PDF, JPG, PNG, or WebP file.");
  return file.slice(0, file.size, type);
}

export async function createWorkingFile(mockId, file, questions, wholeSheet=false) {
  const blob = await typedFile(file);
  return {
    id: crypto.randomUUID(), mockId, questions, blob, ...(wholeSheet?{wholeSheet:true}:{}),
    name: file.name.slice(0, 200), addedAt: new Date().toISOString()
  };
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("aleph-mock-working", 2);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("files")) {
        request.result.createObjectStore("files", {keyPath: "id"}).createIndex("byMock", "mockId");
      }
      if (!request.result.objectStoreNames.contains("feedback")) request.result.createObjectStore("feedback");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function transact(mode, work, table="files") {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(table, mode);
    let result, failure;
    tx.oncomplete = () => {db.close(); resolve(result);};
    tx.onabort = () => {db.close(); reject(failure || tx.error || new Error("Could not save the file."));};
    work(tx.objectStore(table), value => {result = value;}, error => {failure = error; tx.abort();});
  });
}

export function workingForMock(mockId) {
  return transact("readonly", (store, done) => {
    const query = store.index("byMock").getAll(mockId);
    query.onsuccess = () => done(query.result.sort((a,b) => a.addedAt.localeCompare(b.addedAt)));
  });
}

export function saveWorkingFiles(mockId, files) {
  if (!files.length) return Promise.resolve(0);
  return transact("readwrite", (store, done, fail) => {
    const query = store.index("byMock").getAll(mockId);
    query.onsuccess = () => {
      const existing = query.result;
      const ids = new Set(existing.map(file => file.id));
      const incoming = files.filter(file => !ids.has(file.id));
      for (const file of incoming) store.add(file);
      done(incoming.length);
    };
  });
}

export function feedbackCache(key, value) {
  if (value!==undefined) return transact("readwrite",store=>{store.put(value,key);},"feedback");
  return transact("readonly",(store,done)=>{
    const query=store.get(key);
    query.onsuccess=()=>done(query.result);
  },"feedback");
}

export function removeWorkingFile(id) {
  return transact("readwrite", store => {store.delete(id);});
}

export function attachedBeforeLock(mock, file) {
  return !mock.snapshot || Date.parse(file.addedAt) < Date.parse(mock.snapshot.savedAt);
}

export async function exportWorkingFiles(files) {
  return Promise.all(files.map(async ({blob, ...record}) => {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 16384) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
    }
    return {...record, type: blob.type, data: btoa(binary)};
  }));
}

export async function importWorkingFiles(payload, mocks) {
  if (payload === undefined) return [];
  if (mocks.length !== 1 || !Array.isArray(payload)) {
    throw new Error("The working bundle must contain one mock.");
  }
  const [mock] = mocks, result = [], ids = new Set();
  for (const file of payload) {
    if (!file || typeof file.id !== "string" || !idPattern.test(file.id) || ids.has(file.id) ||
        file.mockId !== mock.id || typeof file.name !== "string" || !file.name.length || file.name.length > 200 ||
        !Number.isFinite(Date.parse(file.addedAt)) || !allowed.includes(file.type) ||
        !Array.isArray(file.questions) || !file.questions.length || file.questions.length > mock.rows.length ||
        file.questions.some(number => !Number.isInteger(number) || number < 1 || number > mock.rows.length) ||
        new Set(file.questions).size !== file.questions.length ||
        typeof file.data !== "string") {
      throw new Error("The working bundle contains an invalid file entry.");
    }
    const bytes = Uint8Array.from(atob(file.data), char => char.charCodeAt(0));
    if (contentType(bytes.subarray(0, 12)) !== file.type) {
      throw new Error("The working bundle contains an unsupported file.");
    }
    const blob = await typedFile(new Blob([bytes], {type: file.type}));
    const {id, mockId, name, addedAt, questions} = file;
    ids.add(id);
    result.push({id, mockId, name, addedAt, questions, blob,...(file.wholeSheet===true?{wholeSheet:true}:{})});
  }
  return result;
}
