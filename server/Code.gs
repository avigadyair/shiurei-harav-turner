/**
 * שיעורי הרב דוד טורנר – שרת האפליקציה (Google Apps Script)
 * רץ בחשבון בעל התיקייה. בונה אינדקס של כל הקבצים בתיקייה ומקבל העלאות.
 */

const ROOT_ID = '18uJlCZZkHguhFFU22jaV9WQaZzT9EmmZ';
const INDEX_FILE_NAME = 'shiurim-app-index.json';

/* ---------- בניית האינדקס ---------- */

function buildIndex() {
  const root = DriveApp.getFolderById(ROOT_ID);
  const files = [];
  const folders = [];
  walk_(root, [], files, folders);
  const index = {
    updated: new Date().toISOString(),
    count: files.length,
    folders: folders,
    files: files
  };
  saveIndex_(JSON.stringify(index));
  return index.count;
}

function walk_(folder, path, files, folders) {
  const fit = folder.getFiles();
  while (fit.hasNext()) {
    const f = fit.next();
    const mime = f.getMimeType();
    files.push({
      id: f.getId(),
      name: f.getName(),
      mime: mime,
      type: mime.indexOf('audio') === 0 ? 'audio'
          : mime.indexOf('video') === 0 ? 'video'
          : mime === 'application/pdf' ? 'pdf' : 'other',
      size: f.getSize(),
      path: path,
      folderId: folder.getId(),
      created: f.getDateCreated().toISOString(),
      modified: f.getLastUpdated().toISOString()
    });
  }
  const dit = folder.getFolders();
  while (dit.hasNext()) {
    const d = dit.next();
    const p = path.concat([d.getName()]);
    folders.push({ id: d.getId(), path: p });
    walk_(d, p, files, folders);
  }
}

function saveIndex_(json) {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('INDEX_FILE_ID');
  if (id) {
    try { DriveApp.getFileById(id).setContent(json); return; } catch (e) {}
  }
  const file = DriveApp.createFile(INDEX_FILE_NAME, json, 'application/json');
  props.setProperty('INDEX_FILE_ID', file.getId());
}

function readIndex_() {
  const cache = CacheService.getScriptCache();
  const id = PropertiesService.getScriptProperties().getProperty('INDEX_FILE_ID');
  if (!id) { buildIndex(); return readIndex_(); }
  return DriveApp.getFileById(id).getBlob().getDataAsString();
}

/* ---------- API ---------- */

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'index';
  if (action === 'index') return json_(readIndex_(), true);
  if (action === 'ping') return json_({ ok: true });
  return json_({ ok: false, error: 'unknown action' });
}

/**
 * העלאה: גוף הבקשה JSON (Content-Type: text/plain כדי להימנע מ-CORS preflight)
 * { code, folderId, fileName, mime, data (base64) }
 */
function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const uploader = checkCode_(req.code);
    if (!uploader) return json_({ ok: false, error: 'קוד העלאה שגוי' });

    if (req.action === 'checkCode') return json_({ ok: true, name: uploader });

    const folderId = req.folderId || ROOT_ID;
    let folder = DriveApp.getFolderById(folderId);
    if (!isInsideRoot_(folder)) return json_({ ok: false, error: 'תיקייה לא חוקית' });
    if (req.newFolder) {
      const name = String(req.newFolder).slice(0, 100);
      const ex = folder.getFoldersByName(name);
      folder = ex.hasNext() ? ex.next() : folder.createFolder(name);
    }

    const bytes = Utilities.base64Decode(req.data);
    const blob = Utilities.newBlob(bytes, req.mime || 'application/octet-stream', req.fileName);
    const file = folder.createFile(blob);
    file.setDescription('הועלה דרך האפליקציה ע"י ' + uploader);
    buildIndex();
    return json_({ ok: true, id: file.getId() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function checkCode_(code) {
  if (!code) return null;
  const raw = PropertiesService.getScriptProperties().getProperty('UPLOAD_CODES') || '{}';
  const codes = JSON.parse(raw); // { "קוד": "שם המעלה" }
  return codes[code] || null;
}

function isInsideRoot_(folder) {
  let f = folder;
  for (let i = 0; i < 20; i++) {
    if (f.getId() === ROOT_ID) return true;
    const parents = f.getParents();
    if (!parents.hasNext()) return false;
    f = parents.next();
  }
  return false;
}

function json_(obj, isString) {
  return ContentService
    .createTextOutput(isString ? obj : JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ---------- הגדרה חד-פעמית ---------- */

/** להריץ פעם אחת: בונה אינדקס ומגדיר עדכון אוטומטי כל שעה */
function setup() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('buildIndex').timeBased().everyHours(1).create();
  return buildIndex();
}
