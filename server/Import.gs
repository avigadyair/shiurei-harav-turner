/**
 * ייבוא חד-פעמי של שיעורי הרב דוד מתיקיית נחלת בנימין אל תיקיית השיעורים.
 * כל העתקה נעשית בתוך הדרייב (בלי הורדה), כל קובץ שכבר קיים ביעד באותו שם – מדולג,
 * כך שאפשר להריץ שוב ושוב בבטחה. ממשיך לבד כל 10 דקות עד הסוף.
 */
const IMP_SRC = '1yd1nRBRJXsmNYeeSCsywvmFtn5oupQeb';   // "הרב דוד" בנחלת בנימין
const IMP_MAIN = '1PuSVeddZqHSE4SqRfuAA0URqeDr353hK';  // התיקייה הראשית של נחלת בנימין
const NB = 'נחלת בנימין';

// [נתיב מקור בתוך "הרב דוד", נתיב יעד בתוך תיקיית השיעורים]
const IMP_MAP = [
  ['אמונה/דרך הקודש', ["כתבי הרב", "אורות הקודש", "אוה''ק ג", 'דרך הקודש', NB]],
  ['אמונה/מוסר הקודש', ["כתבי הרב", "אורות הקודש", "אוה''ק ג", 'מוסר הקודש', NB]],
  ["אמונה/אורות/אורות התחיה תשפ''ז", ['כתבי הרב', 'אורות', "אורות התחיה תשפ''ז - " + NB]],
  ['אמונה/אורות/ישראל ותחייתו- שבט אדר תשפה', ['כתבי הרב', 'אורות', 'ישראל ותחייתו', "שבט אדר תשפ''ה - " + NB]],
  ['אמונה/אורות/המלחמה- כסליו תשפ ה', ['כתבי הרב', 'אורות', 'המלחמה', "כסליו תשפ''ה - " + NB]],
  ['אמונה/אורות/ארץ ישראל - אלול חשוון תשפ"ה.', ['כתבי הרב', 'אורות', 'אורות ארץ ישראל', "אלול חשוון תשפ''ה - " + NB]],
  ['אמונה/אורות התשובה', ['כתבי הרב', 'אורות התשובה', NB]],
  ['אמונה/אורות התורה', ['כתבי הרב', 'אורות התורה', NB]],
  ['אמונה/עולת ראיה/אנא בכח', ['אנא בכוח', NB]],
  ['אמונה/עולת ראיה', ["כתבי הרב", "עולת ראי''ה", NB], 'filesOnly'],
  ['אמונה/מאמר הדור', ['כתבי הרב', 'עקבי הצאן', 'מאמר הדור', NB]],
  ['אמונה/דעת אלהים', ['כתבי הרב', 'עקבי הצאן', 'דעת א-לקים', NB]],
  ['אמונה/סוגיות בעקבי הצאן', ['כתבי הרב', 'עקבי הצאן', 'סוגיות בעקבי הצאן - ' + NB]],
  ['אמונה/שמונה קבצים/קובץ ו', ['כתבי הרב', 'שמונה קבצים', 'קובץ ו - ' + NB]],
  ['אמונה/ערפילי טוהר', ['כתבי הרב', 'שמונה קבצים', 'ערפילי טוהר - ' + NB]],
  ['אמונה/מהרל/נתיבות עולם ב', ["מהר''ל", 'נתיבות עולם', 'נתיבות עולם ב - ' + NB]],
  ['אמונה/מהרל/גבורת ה', ["מהר''ל", "גבורות ה'", NB]],
  ['אמונה/מהרל/נצח ישראל', ["מהר''ל", 'נצח ישראל', NB]],
  ['אמונה/מורה הנבוכים', ['מורה נבוכים', NB]],
  ['אמונה/מועדים/תשעה באב', ['מועדים', 'בין המצרים', NB]],
  ['אמונה/מועדים/שבועות', ['מועדים', 'שבועות', NB]],
  ['אמונה/מועדים/חודש אייר', ['מועדים', 'אייר', NB]],
  ['אמונה/מועדים/פסח', ['מועדים', 'פסח', NB]],
  ['אמונה/מועדים/פורים', ['מועדים', 'פורים', NB]],
  ['אמונה/מועדים/חנוכה', ['מועדים', 'חנוכה', NB]],
  ['אמונה/מועדים/ראש השנה', ['מועדים', 'תשרי', 'ראש השנה', NB]],
  ['אמונה/מועדים/יום כיפור', ['מועדים', 'תשרי', 'יום כיפור', NB]],
  ['אמונה/מועדים', ['מועדים', NB], 'filesOnly'],
  ['אמונה/פ"ש לחיילים', ['פרשת שבוע', "פ''ש לחיילים - " + NB]],
  ['אמונה/שיעורים חד פעמיים', ['שונים', NB]],
  ['גמרא/בבא מציעא', ['גמרא', 'בבא מציעא', NB]],
  ['גמרא/בבא קמא', ['גמרא', 'בבא קמא', NB]],
  ['גמרא/גיטין עיון תשפה', ['גמרא', 'גיטין', "עיון תשפ''ה - " + NB]],
  ['גמרא/עיון מהיר גיטין תשפה', ['גמרא', 'גיטין', "עיון מהיר תשפ''ה - " + NB]],
  ['גמרא/עיון קידושין אלול תשפד- כסליו תשפה', ['גמרא', 'קידושין', "עיון אלול תשפ''ד - כסליו תשפ''ה - " + NB]],
  ['גמרא/סוגיות חגים', ['גמרא', 'סוגיות חגים - ' + NB]],
];

// קבצים בודדים מהתיקייה הראשית: [נתיב תיקייה בתוך הראשית, שם קובץ, יעד]
const IMP_FILES = [
  ['תוכנית אמונה דעת אלוקים/מפגשי חבורות', 'התוועדות ושיעור של הרב דוד לכלל החבורות.mp3', ['כתבי הרב', 'עקבי הצאן', 'דעת א-לקים', NB]],
  ['תוכנית אמונה דעת אלוקים/מפגשי חבורות/אלול בגבש', 'שיעור הרב דוד מפגש אלול.m4a', ['כתבי הרב', 'עקבי הצאן', 'דעת א-לקים', NB]],
  ['תוכנית אמונה דעת אלוקים/אסיף', '.m4aהרב דוד - אסיף דעת א-להים 1', ['כתבי הרב', 'עקבי הצאן', 'דעת א-לקים', NB]],
  ['פרשת שבוע', 'התוועדות הרב דוד פרשת ויחי.mp3', ['פרשת שבוע', NB]],
  ['אירועים/ליל הושענא רבה תשפז', 'ליל הושענא רבה תשפז- הרב דוד- השמחה והשחוק סוכות ושמיני עצרת.mp3', ['מועדים', 'תשרי', 'סוכות', 'הושענא רבה', NB]],
  ['אירועים/קמפיין אמת מארץ תצמח/ערב רתימה', 'הרב דוד 2.mp3', ['שונים', NB]],
  ['אירועים/קמפיין אמת מארץ תצמח/ערב רתימה', 'הרב דוד ערב רתימה.mp3', ['שונים', NB]],
  ['אירועים/מבצע עם כלביא', 'הרב דוד - עם כלביא.mp3', ['שונים', NB]],
  ['אירועים/יום עיון שבוע חזרות בחוות ניסן תשפה', 'הרב דוד.mp3', ['שונים', NB]],
  ['שיעורים למועדים/מועדי אייר', 'התוועדות הכנה לג בעומר הרב דוד.aac', ['מועדים', 'אייר', NB]],
  ['שיעורים למועדים/פורים', 'התוועדות לקראת פורים עם הרב ראובן ששון והרב דוד מוצש תרומה תשפו.mp3', ['מועדים', 'פורים', NB]],
  ['שיעורים חד פעמיים', "התוועדות ערש''ק פרשת ויצא עם הרב דוד והרב שלומי הילולא לרב מרדכי ולרב חרלפ.mp3", ['שונים', NB]],
  ['שיעורים חד פעמיים', 'התוועדות הרב דוד והרב שלומי יד אייר.mp3', ['שונים', NB]],
  ['שיעורים חד פעמיים', 'אזכרה לרב מרדכי הרב דוד והרב שי שאוליין.mp3', ['שונים', NB]],
  ['שיעורים חד פעמיים', 'הרב יאיר קרוב והרב דוד ערב יום טוב י טבת.mp3', ['שונים', NB]],
  ['שיעורים חד פעמיים', 'ערב יום טוב י טבת הרב דוד.mp3', ['שונים', NB]],
  ['הרב רפי למפרט/תכנית חבד/אלול', 'הרב דוד המלך בשדה.mp3', ["חב''ד", NB]],
  ['הרב רפי למפרט/תכנית חבד/אלול', 'הרב דוד ליקוטי תורה תקעו בחודש שופר.mp3', ["חב''ד", NB]],
];

const SKIP_EXT = /\.(docx?|lnk|txt|pdf\.lnk)$/i;

function subFolder_(parent, name, create) {
  const it = parent.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  return create ? parent.createFolder(name) : null;
}
function byPath_(root, rel, create) {
  let f = root;
  for (const p of rel.split('/').filter(Boolean)) { f = subFolder_(f, p, create); if (!f) throw new Error('לא נמצא: ' + rel); }
  return f;
}
function destFolder_(parts) { let f = DriveApp.getFolderById(ROOT_ID); parts.forEach(p => f = subFolder_(f, p, true)); return f; }
function wanted_(file) {
  if (file.getSize() === 0) return false;
  if (SKIP_EXT.test(file.getName())) return false;
  const m = file.getMimeType();
  return !m.startsWith('application/vnd.google-apps') && !/word|officedocument|text\//.test(m);
}
function copyOne_(file, dest, st) {
  if (dest.getFilesByName(file.getName()).hasNext()) { st.skipped++; return; }
  file.makeCopy(file.getName(), dest); st.copied++; st.bytes += file.getSize();
}
function copyTree_(src, dest, filesOnly, st, deadline) {
  const fi = src.getFiles();
  while (fi.hasNext()) { if (Date.now() > deadline) throw 'TIME'; const f = fi.next(); if (wanted_(f)) copyOne_(f, dest, st); }
  if (filesOnly) return;
  const di = src.getFolders();
  while (di.hasNext()) { const d = di.next(); copyTree_(d, subFolder_(dest, d.getName(), true), false, st, deadline); }
}

/** להריץ פעם אחת: מתחיל את הייבוא וממשיך לבד עד הסוף */
function startImport() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'importRun').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('importRun').timeBased().everyMinutes(10).create();
  importRun();
}

function importRun() {
  const deadline = Date.now() + 5 * 60 * 1000;
  const props = PropertiesService.getScriptProperties();
  const st = JSON.parse(props.getProperty('IMPORT_STATE') || '{"copied":0,"skipped":0,"bytes":0,"done":[]}');
  const src = DriveApp.getFolderById(IMP_SRC), main = DriveApp.getFolderById(IMP_MAIN);
  try {
    IMP_MAP.forEach((m, i) => {
      if (st.done.includes('m' + i)) return;
      copyTree_(byPath_(src, m[0]), destFolder_(m[1]), m[2] === 'filesOnly', st, deadline);
      st.done.push('m' + i);
    });
    IMP_FILES.forEach((m, i) => {
      if (st.done.includes('f' + i)) return;
      if (Date.now() > deadline) throw 'TIME';
      const folder = byPath_(main, m[0]);
      const it = folder.getFilesByName(m[1]);
      if (it.hasNext()) copyOne_(it.next(), destFolder_(m[2]), st);
      else Logger.log('לא נמצא קובץ: ' + m[0] + ' :: ' + m[1]);
      st.done.push('f' + i);
    });
    // סיום
    ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'importRun').forEach(t => ScriptApp.deleteTrigger(t));
    st.finished = new Date().toISOString();
    buildIndex();
  } catch (e) {
    if (e !== 'TIME') { st.lastError = String(e); Logger.log(e); }
  }
  props.setProperty('IMPORT_STATE', JSON.stringify(st));
  Logger.log(JSON.stringify({ copied: st.copied, skipped: st.skipped, GB: (st.bytes / 1e9).toFixed(2), steps: st.done.length + '/' + (IMP_MAP.length + IMP_FILES.length), finished: st.finished || '', err: st.lastError || '' }));
}

function storageCheck() {
  Logger.log('בשימוש: ' + (DriveApp.getStorageUsed() / 1e9).toFixed(1) + 'GB מתוך ' + (DriveApp.getStorageLimit() / 1e9).toFixed(1) + 'GB');
}
