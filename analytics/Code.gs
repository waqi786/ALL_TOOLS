/* ROOTS visit counter. Lives in your own Google Sheet, see SETUP.md.
   "visits" sheet: one private row per page view. doGet returns totals only, for the public CSV files. */
var FIELDS = ['view_id', 'session_id', 'seq', 'date', 'local_time', 'utc_time', 'weekday', 'hour', 'month', 'year', 'page', 'tool', 'tool_view', 'came_from', 'campaign_source', 'campaign_medium',
  'campaign_name', 'visitor_type', 'visit_number', 'pages_this_visit', 'first_page', 'country', 'timezone',
  'language', 'device', 'system', 'browser', 'browser_version', 'screen_size', 'window_width', 'orientation',
  'touch_screen', 'theme', 'connection', 'page_load_ms', 'tool_load_ms', 'seconds_on_page', 'active_seconds',
  'scroll_percent', 'clicks', 'tool_opened', 'opened_tree', 'opened_flow', 'questionnaire_opened',
  'questionnaire_seconds', 'questionnaire_sent', 'comments_opened', 'comment_started',
  'comment_sent_to_github', 'draft_opened', 'links_out', 'last_link_out', 'copy_link', 'full_page_opened',
  'hero_topics_viewed', 'theme_changed', 'clicks_in_tool', 'searches_in_tool', 'search_words',
  'buttons_in_tool', 'papers_opened', 'zooms_in_tool', 'keys_in_tool', 'errors', 'left_after'];
var FEW = 3; // a value seen in fewer visits than this is not published

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || e.postData.contents.length > 8000) return reply('ignored');
    var d = JSON.parse(e.postData.contents);
    if (!/^[a-z0-9]{6,20}$/.test(d.view_id || '')) return reply('ignored');
    var row = FIELDS.map(function (f) { return clean(d[f]); });
    lock.waitLock(15000);
    var s = sheet(), last = s.getLastRow(), at = 0;
    if (last > 1) {
      var from = Math.max(2, last - 1999);
      var ids = s.getRange(from, 1, last - from + 1, 1).getValues();
      for (var i = ids.length - 1; i >= 0; i--) if (ids[i][0] === d.view_id) { at = from + i; break; }
    }
    if (at) {
      var old = Number(s.getRange(at, FIELDS.indexOf('seq') + 1).getValue()) || 0;
      if (old < Number(d.seq)) s.getRange(at, 1, 1, FIELDS.length).setValues([row]);
    } else s.appendRow(row);
    return reply('ok');
  } catch (err) { return reply('error'); }
  finally { lock.releaseLock(); }
}

function doGet() {
  var v = sheet().getDataRange().getValues();
  return ContentService.createTextOutput(JSON.stringify(totals(v[0], v.slice(1)))).setMimeType(ContentService.MimeType.JSON);
}

function totals(head, rows) {
  var at = {}; head.forEach(function (h, i) { at[h] = i; });
  var val = function (r, f) { var x = r[at[f]]; return x === undefined || x === null ? '' : x; };
  var num = function (r, f) { return Number(val(r, f)) || 0; };
  var day = function (r) { var x = val(r, 'date'); return x instanceof Date ? Utilities.formatDate(x, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(x); };
  var sum = function (rs, f) { return rs.reduce(function (a, r) { return a + num(r, f); }, 0); };
  var avg = function (rs, f) { return rs.length ? Math.round(sum(rs, f) / rs.length) : 0; };
  var visits = function (rs) { var o = {}; rs.forEach(function (r) { o[val(r, 'session_id')] = 1; }); return Object.keys(o).length; };
  var group = function (key) { var o = {}; rows.forEach(function (r) { var k = String(key(r)); if (k) (o[k] = o[k] || []).push(r); }); return o; };
  var COUNTS = ['clicks', 'questionnaire_opened', 'comments_opened', 'comment_sent_to_github', 'draft_opened', 'links_out', 'copy_link', 'full_page_opened', 'searches_in_tool', 'papers_opened'];
  var line = function (rs) { return [rs.length, visits(rs), avg(rs, 'seconds_on_page'), avg(rs, 'active_seconds'), avg(rs, 'scroll_percent')].concat(COUNTS.map(function (c) { return sum(rs, c); })); };
  var cols = ['page_views', 'visits', 'average_seconds', 'average_active_seconds', 'average_scroll_percent'].concat(COUNTS);
  var table = function (name, g) { return [[name].concat(cols)].concat(Object.keys(g).sort().map(function (k) { return [k].concat(line(g[k])); })); };

  var breakdown = [['what', 'value', 'page_views', 'visits', 'share_percent', 'average_active_seconds']];
  ['country', 'language', 'device', 'system', 'browser', 'screen_size', 'orientation', 'touch_screen', 'theme', 'connection', 'came_from', 'campaign_source', 'campaign_medium', 'campaign_name',
   'visitor_type', 'weekday', 'hour', 'month', 'page', 'tool_opened', 'tool_view', 'last_link_out', 'buttons_in_tool', 'search_words'].forEach(function (f) {
    var o = {};
    rows.forEach(function (r) { String(val(r, f)).split(' | ').forEach(function (x) { if (x !== '') (o[x] = o[x] || []).push(r); }); });
    var few = [];
    Object.keys(o).sort(function (a, b) { return o[b].length - o[a].length; }).forEach(function (k) {
      if (visits(o[k]) < FEW) { few = few.concat(o[k]); return; }
      breakdown.push([f, k, o[k].length, visits(o[k]), Math.round(1000 * o[k].length / rows.length) / 10, avg(o[k], 'active_seconds')]);
    });
    if (few.length) breakdown.push([f, 'other (fewer than ' + FEW + ' visits each)', few.length, visits(few), Math.round(1000 * few.length / rows.length) / 10, avg(few, 'active_seconds')]);
  });
  var out = {
    'daily.csv': table('date', group(day)),
    'tools.csv': table('tool', group(function (r) { return val(r, 'tool'); })),
    'total.csv': table('period', rows.length ? { 'all time': rows } : {}),
    'breakdown.csv': breakdown
  };
  for (var k in out) out[k] = out[k].map(function (r) { return r.map(csv).join(','); }).join('\n') + '\n';
  return out;
}

function csv(x) { x = String(x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }
function clean(x) {
  if (typeof x === 'number' && isFinite(x)) return x;
  x = String(x === undefined || x === null ? '' : x).replace(/[\r\n\t]+/g, ' ').slice(0, 300);
  return /^[=+\-@]/.test(x) ? ' ' + x : x; // a visitor's text must never run as a formula
}
function reply(t) { return ContentService.createTextOutput(t); }
function sheet() {
  var b = SpreadsheetApp.getActiveSpreadsheet(), s = b.getSheetByName('visits');
  if (!s) { s = b.insertSheet('visits'); s.appendRow(FIELDS); s.setFrozenRows(1); }
  return s;
}
