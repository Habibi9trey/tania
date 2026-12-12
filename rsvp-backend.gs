/**
 * Tania is One — RSVP backend (Google Apps Script)
 *
 * Receives RSVP form submissions from the website, appends each one
 * as a row in the Google Sheet, and sends a fairy-themed notification
 * email with a link to the sheet. Full setup steps are in README.md.
 */

// Who gets the notification. Comma-separate several: 'one@gmail.com,two@gmail.com'
const NOTIFY_EMAIL = 'habibi93.ab@gmail.com';

// The long id in the sheet's address: docs.google.com/spreadsheets/d/<THIS PART>/edit
const SHEET_ID = 'PASTE-YOUR-SHEET-ID-HERE';
const SHEET_URL = 'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit?usp=sharing';
const SHEET_NAME = 'RSVPs';

function doPost(e) {
  const p = (e && e.parameter) || {};

  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp', 'Name', 'Attending', 'Party size', 'Note']);
    sheet.getRange(1, 1, 1, 5).setFontWeight('bold');
  }

  sheet.appendRow([new Date(), p.name || '', p.attending || '', p.guests || '', p.note || '']);

  const name = p.name || 'Someone';
  const coming = /accept/i.test(p.attending || '');
  const tally = countRsvps(sheet);

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    name: "Tania's Fairy Mail",
    subject: "🧚 Tania's 1st Birthday RSVP — " + name,
    body:
      'A new RSVP just fluttered in!\n\n' +
      'Name: ' + name + '\n' +
      'Attending: ' + (p.attending || '—') + '\n' +
      'Party size: ' + (p.guests || '—') + '\n' +
      'Wish for Tania: ' + (p.note || '—') + '\n\n' +
      'So far: ' + tally.yes + ' coming (' + tally.guests + ' guests), ' + tally.no + " can't make it\n\n" +
      'All RSVPs: ' + SHEET_URL,
    htmlBody: buildEmail(name, p, coming, tally)
  });

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Counts who is coming so far, from the sheet. */
function countRsvps(sheet) {
  const rows = sheet.getDataRange().getValues().slice(1);
  const tally = { yes: 0, guests: 0, no: 0 };
  rows.forEach(function (r) {
    const answer = String(r[2]);
    if (/accept/i.test(answer)) { tally.yes++; tally.guests += Number(r[3]) || 1; }
    else if (/decline/i.test(answer)) { tally.no++; }
  });
  return tally;
}

/** Keeps anything a guest typed from breaking the email layout. */
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** The fairy-themed email. */
function buildEmail(name, p, coming, tally) {
  const serif = "Georgia, 'Times New Roman', serif";
  const sans = "'Trebuchet MS', Verdana, Arial, sans-serif";
  const label = 'padding:10px 0;font:11px ' + sans + ';letter-spacing:2px;text-transform:uppercase;color:#8d7ba3;width:38%;vertical-align:top;border-bottom:1px dashed #ecdff7;';
  const value = 'padding:10px 0;font:17px ' + serif + ';color:#4f2f73;vertical-align:top;border-bottom:1px dashed #ecdff7;';
  const pill = coming
    ? 'background:#dff3e6;color:#3f7d5a;border:1px solid #a8d8b9;'
    : 'background:#ffe3ec;color:#b3476f;border:1px solid #f4b6c8;';

  return '' +
    '<div style="margin:0;padding:28px 12px;background:#f6ecfb;">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" align="center" width="100%" style="max-width:520px;margin:0 auto;background:#fffaf3;border:2px solid #f6dc98;border-radius:26px;overflow:hidden;">' +

      '<tr><td style="padding:34px 28px 26px;text-align:center;background:#eadcfb;background-image:linear-gradient(135deg,#eadcfb,#ffdbe8);">' +
        '<div style="font-size:40px;line-height:1;">🧚</div>' +
        '<div style="font:11px ' + sans + ';letter-spacing:3px;text-transform:uppercase;color:#7b4fa0;margin-top:12px;">Tania is one · fairy mail</div>' +
        '<div style="font:italic 28px ' + serif + ';color:#4f2f73;margin-top:8px;line-height:1.25;">A new RSVP has fluttered in!</div>' +
      '</td></tr>' +

      '<tr><td style="padding:26px 28px 6px;">' +
        '<table role="presentation" cellpadding="0" cellspacing="0" width="100%">' +
          '<tr><td style="' + label + '">Guest</td><td style="' + value + '"><strong>' + esc(name) + '</strong></td></tr>' +
          '<tr><td style="' + label + '">Reply</td><td style="' + value + '"><span style="display:inline-block;padding:4px 14px;border-radius:999px;font:bold 13px ' + sans + ';' + pill + '">' +
            (coming ? '✨ Joyfully accepts' : "Sadly can't make it") + '</span></td></tr>' +
          '<tr><td style="' + label + '">Party size</td><td style="' + value + '">' + esc(p.guests || '—') + '</td></tr>' +
          '<tr><td style="' + label + 'border-bottom:0;">Wish for Tania</td><td style="' + value + 'border-bottom:0;font-style:italic;">' +
            (p.note ? '“' + esc(p.note) + '”' : '—') + '</td></tr>' +
        '</table>' +
      '</td></tr>' +

      '<tr><td style="padding:14px 28px 4px;">' +
        '<div style="background:#fff1cf;border:1px dashed #e6b94d;border-radius:18px;padding:14px 16px;text-align:center;font:15px ' + serif + ';color:#4f2f73;">' +
          '<strong>' + tally.yes + '</strong> coming &nbsp;·&nbsp; <strong>' + tally.guests + '</strong> guests in all &nbsp;·&nbsp; <strong>' + tally.no + "</strong> can't make it" +
        '</div>' +
      '</td></tr>' +

      '<tr><td style="padding:24px 28px 30px;text-align:center;">' +
        '<a href="' + SHEET_URL + '" style="display:inline-block;padding:14px 30px;border-radius:999px;background:#7b4fa0;color:#ffffff;text-decoration:none;font:bold 13px ' + sans + ';letter-spacing:2px;text-transform:uppercase;">Open the RSVP sheet</a>' +
        '<div style="font:12px ' + sans + ';color:#8d7ba3;margin-top:14px;word-break:break-all;">' + SHEET_URL + '</div>' +
      '</td></tr>' +

      '<tr><td style="padding:18px 28px;text-align:center;background:#f6ecfb;font:italic 14px ' + serif + ';color:#7b4fa0;">' +
        'Saturday, February 6 · 2:00 PM · The Courtyard, Airfield' +
      '</td></tr>' +

    '</table></div>';
}

/**
 * Preview: choose "sendTestEmail" in the toolbar and click Run.
 * It adds one sample row to the sheet and sends you the themed email.
 */
function sendTestEmail() {
  doPost({ parameter: { name: 'Test Fairy', attending: 'Joyfully accepts', guests: '3', note: 'Happy first birthday, little fairy!' } });
}
