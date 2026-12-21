/**
 * ALPHATORY 알파벳 프로그램 - 구글시트 연동 스크립트
 * 이 시트에 붙여 넣고(확장 프로그램 > Apps Script) setup()을 한 번 실행한 뒤 '웹 앱'으로 배포하세요.
 * 시트: 명단 / 숙제 / 학습기록 / 입모양영상 / 학생현황 / 글자별현황
 */
const SH = {roster: '명단', hw: '숙제', log: '학습기록', vid: '입모양영상', sum: '학생현황', let: '글자별현황'};
const FOLDER = '알파토리_입모양영상';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('알파토리')
    .addItem('시트 초기화 (처음 한 번)', 'setup')
    .addItem('영상 폴더 위치 보기', 'folderInfo')
    .addToUi();
}

function mk_(ss, name, head, sample, widths) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#0e6d62').setFontColor('#ffffff');
    if (sample && sample.length) sh.getRange(2, 1, sample.length, head.length).setValues(sample);
    sh.setFrozenRows(1);
  }
  (widths || []).forEach((w, i) => sh.setColumnWidth(i + 1, w));
  return sh;
}

function setup() {
  const ss = SpreadsheetApp.getActive();
  const r = mk_(ss, SH.roster, ['반', '이름', '비밀번호(4자리)', '구분(유치부/초등부)', '메모'], [['A반', '하루', '1234', '유치부', '예시입니다. 지우고 학생을 적어 주세요']], [90, 110, 120, 140, 220]);
  r.getRange('C:C').setNumberFormat('@');   // 0123처럼 앞이 0이어도 그대로 저장
  r.getRange('B:B').setNumberFormat('@');
  mk_(ss, SH.hw, ['ID', '등록일', '반(비우면 전체)', '글자(예: ABC)', '메모', '마감일(예: 2026-12-31)'], [['HW1', Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'), '', 'ABC', '이번 주 숙제: A B C 퀴즈 풀기', '']], [80, 100, 120, 130, 280, 150]);
  ss.getSheetByName(SH.hw).getRange('D:D').setNumberFormat('@');
  ss.getSheetByName(SH.hw).getRange('F:F').setNumberFormat('@');
  mk_(ss, SH.log, ['시간', '반', '이름', '구분', '종류', '활동', '글자', '정답(1/0)', '점수', '총문항', '정답수', '걸린초', '숙제ID', '틀린글자'], null, [150, 70, 90, 70, 70, 90, 60, 80, 60, 70, 70, 70, 80, 90]);
  mk_(ss, SH.vid, ['시간', '반', '이름', '글자', '단어', '영상링크', '파일ID'], null, [150, 70, 90, 60, 90, 360, 120]);
  buildSummary_(ss);
  const first = ss.getSheetByName('시트1') || ss.getSheetByName('Sheet1');
  if (first && ss.getSheets().length > 1) ss.deleteSheet(first);
  SpreadsheetApp.getUi().alert('초기화가 끝났어요. 이제 [배포 > 새 배포 > 웹 앱]으로 배포하고 웹 앱 URL을 알려 주세요.');
}

function buildSummary_(ss) {
  const L = "'" + SH.log + "'!", V = "'" + SH.vid + "'!", R = "'" + SH.roster + "'!";
  const s = mk_(ss, SH.sum, ['반', '이름', '구분', '마지막 학습', '푼 문항', '맞힌 문항', '정답률', '학습 횟수', '학습 시간(분)', '입모양 영상', '최근 영상 시간'], null, [80, 100, 80, 120, 80, 80, 80, 80, 100, 100, 130]);
  if (s.getLastRow() > 1) return;
  const rows = [];
  for (let i = 2; i <= 301; i++) {
    const k = L + 'C:C,$B' + i + ',' + L + 'B:B,$A' + i;
    rows.push([
      '=IF(' + R + 'B' + i + '="","",' + R + 'A' + i + ')',
      '=IF(' + R + 'B' + i + '="","",' + R + 'B' + i + ')',
      '=IF($B' + i + '="","",' + R + 'D' + i + ')',
      '=IF($B' + i + '="","",IF(COUNTIFS(' + k + ')=0,"-",TEXT(MAXIFS(' + L + 'A:A,' + k + '),"MM-dd HH:mm")))',
      '=IF($B' + i + '="","",COUNTIFS(' + k + ',' + L + 'E:E,"문항"))',
      '=IF($B' + i + '="","",COUNTIFS(' + k + ',' + L + 'E:E,"문항",' + L + 'H:H,1))',
      '=IF($B' + i + '="","",IF(E' + i + '=0,"",F' + i + '/E' + i + '))',
      '=IF($B' + i + '="","",COUNTIFS(' + k + ',' + L + 'E:E,"세션"))',
      '=IF($B' + i + '="","",ROUND(SUMIFS(' + L + 'L:L,' + k + ',' + L + 'E:E,"세션")/60,1))',
      '=IF($B' + i + '="","",COUNTIFS(' + V + 'C:C,$B' + i + ',' + V + 'B:B,$A' + i + '))',
      '=IF($B' + i + '="","",IF(J' + i + '=0,"-",TEXT(MAXIFS(' + V + 'A:A,' + V + 'C:C,$B' + i + ',' + V + 'B:B,$A' + i + '),"MM-dd HH:mm")))'
    ]);
  }
  s.getRange(2, 1, rows.length, 11).setFormulas(rows);
  s.getRange('G2:G301').setNumberFormat('0%');
  const t = mk_(ss, SH.let, ['글자', '푼 문항', '맞힌 문항', '틀린 문항', '정답률', '글자 학습 횟수'], null, [60, 80, 90, 90, 80, 110]);
  if (t.getLastRow() > 1) return;
  const ls = [];
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function (c, j) {
    const i = j + 2;
    ls.push([c,
      '=COUNTIFS(' + L + 'G:G,A' + i + ',' + L + 'E:E,"문항")',
      '=COUNTIFS(' + L + 'G:G,A' + i + ',' + L + 'E:E,"문항",' + L + 'H:H,1)',
      '=B' + i + '-C' + i,
      '=IF(B' + i + '=0,"",C' + i + '/B' + i + ')',
      '=COUNTIFS(' + L + 'G:G,A' + i + ',' + L + 'E:E,"글자학습")']);
  });
  t.getRange(2, 1, 26, 6).setFormulas(ls);
  t.getRange('E2:E27').setNumberFormat('0%');
}

function folderInfo() {
  SpreadsheetApp.getUi().alert('영상은 내 구글 드라이브의 "' + FOLDER + '" 폴더(반/이름별 하위 폴더)에 저장돼요.\n나만 볼 수 있어요. 공유하지 마세요.\n' + root_().getUrl());
}

/* ---------- 웹 앱 ---------- */
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet(e) { return out_({ok: true, name: 'ALPHATORY', time: new Date().toISOString()}); }

function pad_(v) { v = String(v == null ? '' : v).trim(); return /^\d{1,4}$/.test(v) ? ('0000' + v).slice(-4) : v; }
function norm_(v) { return String(v == null ? '' : v).trim(); }

function find_(name, pin) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.roster);
  if (!sh || sh.getLastRow() < 2) return null;
  const v = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues();
  for (let i = 0; i < v.length; i++) {
    if (norm_(v[i][1]) === norm_(name) && pad_(v[i][2]) === pad_(pin)) return {cls: norm_(v[i][0]), name: norm_(v[i][1]), level: norm_(v[i][3]) || '유치부'};
  }
  return null;
}

function homework_(cls) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.hw), res = [];
  if (!sh || sh.getLastRow() < 2) return res;
  const today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  sh.getRange(2, 1, sh.getLastRow() - 1, 6).getDisplayValues().forEach(function (r) {
    const letters = norm_(r[3]).toUpperCase().replace(/[^A-Z]/g, '').split('').filter(function (c, i, a) { return a.indexOf(c) === i; }).join('');
    if (!letters) return;
    if (norm_(r[2]) && norm_(r[2]) !== cls) return;
    if (norm_(r[5]) && norm_(r[5]) < today) return;
    res.push({id: norm_(r[0]), letters: letters, note: norm_(r[4]), due: norm_(r[5])});
  });
  return res;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.auth) {
      const u = find_(b.auth.name, b.auth.pin);
      if (!u) return out_({ok: false, msg: '이름이나 비밀번호가 달라요. 선생님께 물어봐요.'});
      lock.waitLock(20000);
      logRows_([[new Date(), u.cls, u.name, u.level, '접속', '', '', '', '', '', '', '', '', '']]);
      return out_({ok: true, user: u, homework: homework_(u.cls)});
    }
    if (b.events) {
      const u = find_(b.user && b.user.name, b.user && b.user.pin);
      if (!u) return out_({ok: false, msg: '인증 실패'});
      lock.waitLock(20000);
      const rows = b.events.slice(0, 600).map(function (x) {
        const t = x.t ? new Date(x.t) : new Date();
        if (x.k === 'ans') return [t, u.cls, u.name, u.level, '문항', x.act || '', x.L || '', x.ok ? 1 : 0, '', '', '', '', x.hw || '', ''];
        if (x.k === 'end') return [t, u.cls, u.name, u.level, '세션', x.act || '', '', '', x.pts || 0, x.total || 0, x.good || 0, x.sec || 0, x.hw || '', x.wr || ''];
        if (x.k === 'learn') return [t, u.cls, u.name, u.level, '글자학습', '', x.L || '', '', '', '', '', '', '', ''];
        if (x.k === 'video') return [t, u.cls, u.name, u.level, '영상', '', x.L || '', '', '', '', '', '', '', ''];
        return null;
      }).filter(Boolean);
      logRows_(rows);
      return out_({ok: true, n: rows.length});
    }
    if (b.video) {
      const v = b.video, u = find_(v.name, v.pin);
      if (!u) return out_({ok: false, msg: '인증 실패'});
      if (!v.data || v.data.length > 12 * 1024 * 1024) return out_({ok: false, msg: '영상이 너무 커요. 더 짧게 찍어 주세요.'});
      lock.waitLock(30000);
      const ext = /mp4/.test(v.mime || '') ? 'mp4' : 'webm';
      const stamp = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd_HHmmss');
      const L = String(v.L || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1);
      const blob = Utilities.newBlob(Utilities.base64Decode(v.data), (v.mime || 'video/webm').split(';')[0], u.name + '_' + L + '_' + stamp + '.' + ext);
      const dir = sub_(sub_(root_(), u.cls || '반없음'), u.name);
      const f = dir.createFile(blob);
      SpreadsheetApp.getActive().getSheetByName(SH.vid).appendRow([new Date(), u.cls, u.name, L, norm_(v.word), f.getUrl(), f.getId()]);
      return out_({ok: true, url: f.getUrl()});
    }
    return out_({ok: false, msg: '알 수 없는 요청'});
  } catch (err) {
    return out_({ok: false, msg: String(err)});
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function logRows_(rows) {
  if (!rows.length) return;
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.log);
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
}
function root_() { return sub_(DriveApp.getRootFolder(), FOLDER); }
function sub_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}
