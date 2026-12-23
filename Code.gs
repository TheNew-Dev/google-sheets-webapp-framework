/**
 * ============================================================================
 * Code.gs  -  the small script inside every copy of the template
 * ----------------------------------------------------------------------------
 * You don't have to change anything here. Go back to your spreadsheet and use
 * the menu:  My web app > Set up
 *
 * ProSheet by TheNew-Dev, MIT licence. The work is done by the ProSheet
 * library ("DataLib" on the left under Libraries).
 * ============================================================================
 */

// Leave this empty. It is only needed when this script is NOT inside the
// spreadsheet that it should use (then paste that spreadsheet's ID here).
const SPREADSHEET_ID = '';

/* ------------------------------------------------- menu in the spreadsheet */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('My web app')
    .addItem('Set up', 'showSetup')
    .addItem('Preview', 'showPreview')
    .addToUi();
}

function showSetup() {
  DataLib.showSetup();
}

function showPreview() {
  DataLib.showPreview(sheetId_());
}

function client_setup(action, data) {
  const session = session_();
  try { session.scriptId = ScriptApp.getScriptId(); } catch (e) { /* only used for a shortcut link */ }
  return DataLib.runSetupAction(sheetId_(), action, data, session);
}

/* ------------------------------------------------------------- the web app */

/** Serves the page. Do not modify this function. */
function doGet() {
  rememberAppLink_();
  return DataLib.getAppUI(sheetId_());
}

function client_requestCode(email) {
  return DataLib.requestSignInCode(sheetId_(), email, session_());
}

function client_verifyCode(email, code) {
  return DataLib.verifySignInCode(sheetId_(), email, code, session_());
}

function client_getUserEmail(token) {
  return DataLib.getUserEmail(sheetId_(), session_(token));
}

function client_getData(token) {
  return DataLib.getMyData(sheetId_(), session_(token));
}

function client_updateRow(rowNumber, updates, token) {
  return DataLib.updateMyRow(sheetId_(), rowNumber, updates, session_(token));
}

function client_addRow(values, token) {
  return DataLib.addMyRow(sheetId_(), values, session_(token));
}

/** Fetches the full cascading option tree for one dynamic dropdown column. */
function client_getDropdownTree(columnName, token) {
  return DataLib.getDropdownTree(sheetId_(), columnName, session_(token));
}

function client_deleteRow(rowNumber, softDelete, token) {
  return DataLib.deleteMyRow(sheetId_(), rowNumber, softDelete, session_(token));
}

function client_getFile(rowNumber, columnName, token) {
  return DataLib.getRowFile(sheetId_(), rowNumber, columnName, session_(token));
}

/* ----------------------------------------------------------------- helpers */

/** The ID of the spreadsheet that this script lives in. */
function sheetId_() {
  if (SPREADSHEET_ID) return SPREADSHEET_ID;
  const saved = PropertiesService.getScriptProperties();
  const mine = SpreadsheetApp.getActiveSpreadsheet();
  if (mine) {
    const id = mine.getId();
    if (saved.getProperty('SHEET_ID') !== id) saved.setProperty('SHEET_ID', id);
    return id;
  }
  return saved.getProperty('SHEET_ID');
}

/** This project's own storage, so that nothing is shared with other users of the library. */
function session_(token) {
  return {
    token: token || '',
    properties: PropertiesService.getScriptProperties(),
    cache: CacheService.getScriptCache(),
    lock: LockService.getScriptLock()
  };
}

/** Lets the setup window show the app's link again later. */
function rememberAppLink_() {
  try {
    const link = ScriptApp.getService().getUrl();
    const saved = PropertiesService.getScriptProperties();
    if (link && /\/exec$/.test(link) && saved.getProperty('APP_URL') !== link) saved.setProperty('APP_URL', link);
  } catch (e) { /* only a convenience */ }
}
