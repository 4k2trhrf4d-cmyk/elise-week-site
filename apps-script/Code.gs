var ATTEMPT_HEADERS = [
  "timestamp", "date", "subject", "unit", "difficulty", "question",
  "choices", "answer", "correctAnswer", "result", "attempt", "id", "passage"
];
var WRITING_HEADERS = ["timestamp", "date", "prompt", "text", "words", "id"];

function doPost(e) {
  var data = {};
  try {
    data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return jsonOut({ ok: false, error: "bad json" });
  }
  var token = data.token || (e && e.parameter && e.parameter.token) || "";
  if (!tokenOk(token)) return jsonOut({ ok: false, error: "token" });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    appendAttempts(data.attempts || []);
    appendWriting(data.writing || []);
  } finally {
    lock.releaseLock();
  }
  return jsonOut({ ok: true });
}

function doGet(e) {
  var params = (e && e.parameter) || {};
  if (!tokenOk(params.token || "")) return jsonOut({ ok: false, error: "token" }, params.callback);
  var from = params.from || "";
  var to = params.to || "";
  return jsonOut({
    ok: true,
    attempts: readAttempts(from, to),
    writing: readWriting(from, to)
  }, params.callback);
}

function tokenOk(given) {
  var want = PropertiesService.getScriptProperties().getProperty("SYNC_TOKEN") || "";
  return !!want && String(given) === String(want);
}

function sheetNamed(name, headers) {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(name);
  if (!sheet) sheet = book.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(headers);
  return sheet;
}

function existingIds(sheet) {
  var ids = {};
  var last = sheet.getLastRow();
  if (last < 2) return ids;
  var width = sheet.getLastColumn();
  var values = sheet.getRange(2, 1, last - 1, width).getValues();
  var idCol = width - 1;
  if (sheet.getName() === "Attempts") idCol = 11;
  values.forEach(function (row) {
    if (row[idCol]) ids[String(row[idCol])] = true;
  });
  return ids;
}

function appendAttempts(rows) {
  var sheet = sheetNamed("Attempts", ATTEMPT_HEADERS);
  var ids = existingIds(sheet);
  rows.forEach(function (row) {
    if (!row || !row.id || ids[row.id]) return;
    sheet.appendRow([
      row.ts || "",
      row.date || "",
      row.subject || "",
      row.unit || "",
      row.difficulty || "",
      row.question || "",
      row.choices || "",
      row.answer || "",
      row.correctAnswer || "",
      row.ok ? "right" : "wrong",
      row.attempt || 1,
      row.id,
      row.passage || ""
    ]);
    ids[row.id] = true;
  });
}

function appendWriting(rows) {
  var sheet = sheetNamed("Writing", WRITING_HEADERS);
  var ids = existingIds(sheet);
  rows.forEach(function (row) {
    if (!row || !row.id || ids[row.id]) return;
    sheet.appendRow([
      row.ts || "",
      row.date || "",
      row.prompt || "",
      row.text || "",
      row.words || 0,
      row.id
    ]);
    ids[row.id] = true;
  });
}

function inRange(date, from, to) {
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}

function readAttempts(from, to) {
  var sheet = sheetNamed("Attempts", ATTEMPT_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var values = sheet.getRange(2, 1, last - 1, ATTEMPT_HEADERS.length).getValues();
  var out = [];
  values.forEach(function (row) {
    var date = String(row[1] || "");
    if (!inRange(date, from, to)) return;
    out.push({
      ts: String(row[0] || ""),
      date: date,
      subject: String(row[2] || ""),
      unit: String(row[3] || ""),
      difficulty: String(row[4] || ""),
      question: String(row[5] || ""),
      choices: String(row[6] || ""),
      answer: String(row[7] || ""),
      correctAnswer: String(row[8] || ""),
      ok: String(row[9] || "") === "right",
      attempt: Number(row[10] || 1),
      id: String(row[11] || ""),
      passage: String(row[12] || "")
    });
  });
  return out;
}

function readWriting(from, to) {
  var sheet = sheetNamed("Writing", WRITING_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var values = sheet.getRange(2, 1, last - 1, WRITING_HEADERS.length).getValues();
  var out = [];
  values.forEach(function (row) {
    var date = String(row[1] || "");
    if (!inRange(date, from, to)) return;
    out.push({
      ts: String(row[0] || ""),
      date: date,
      prompt: String(row[2] || ""),
      text: String(row[3] || ""),
      words: Number(row[4] || 0),
      id: String(row[5] || "")
    });
  });
  return out;
}

function jsonOut(obj, callback) {
  var text = JSON.stringify(obj);
  if (callback && /^[A-Za-z_][A-Za-z0-9_]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + text + ")")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}
