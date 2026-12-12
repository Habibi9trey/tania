# Tania is One 🧚

A fairy-themed first-birthday invitation for Tania Nazneen Jeke. A glowing
antique storybook unlocks and opens onto a scroll through a fairy garden that drifts from morning
into a starry night, with:

- fairy dust that follows your finger and bursts wherever you tap
- five hidden fairies to find (hide & seek, with a score chip)
- lanterns for the day, hour and place, plus a countdown in "sleeps"
- a birthday candle to blow out and send Tania a wish
- a toadstool fairy door that opens the RSVP form

Fairy music (a music-box waltz with harp and chimes) starts when the book is
opened, with a mute button bottom-right. It is generated in the browser, so
there are no audio files; `MUSIC_VOLUME` and the `SONG` notes near the bottom
of `index.html` control it.

Everything lives in one file: **index.html**.

## Preview locally

Open a terminal in this folder and run:

```
python3 -m http.server 4173
```

Then visit http://localhost:4173 on your phone-sized browser window.

## RSVP setup (email + Google Sheet) — about 5 minutes

Until you do this, the RSVP button falls back to opening the guest's email
app with their answers pre-filled (works, but depends on the guest hitting
send). With the setup below, every RSVP lands in a Google Sheet **and**
emails you automatically:

1. Go to [sheets.new](https://sheets.new) and create a blank spreadsheet.
   Name it something like *Tania 1st Birthday RSVPs*.
2. In the sheet: **Extensions → Apps Script**.
3. Delete the sample code and paste in the entire contents of
   [`rsvp-backend.gs`](rsvp-backend.gs) from this folder. At the top, set
   `NOTIFY_EMAIL` to whoever should receive the RSVPs and `SHEET_ID` to the
   long id in your sheet's address. To preview the themed email, choose
   `sendTestEmail` in the toolbar and click **Run**.
4. Click **Deploy → New deployment → ⚙️ Select type → Web app**, then set:
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Click **Deploy**, authorize it with your Google account when prompted,
   and copy the **Web app URL** (it ends in `/exec`).
6. Open `index.html`, find this line near the bottom:

   ```js
   const RSVP_ENDPOINT = '';
   ```

   and paste your URL between the quotes:

   ```js
   const RSVP_ENDPOINT = 'https://script.google.com/macros/s/…/exec';
   ```

That's it. Submit a test RSVP on the site and check that a row appears in
the sheet and an email arrives.

> If you ever edit the Apps Script code later, use
> **Deploy → Manage deployments → ✏️ Edit → Version: New version** so the
> same URL picks up your changes.

## Editing the details

All content is plain text inside `index.html`:

- **Date / time / venue** — search for `February 6` and `The Courtyard`.
  The map link sits right under the venue (search for `open in maps`). Keep
  `PARTY_TIME` (near the bottom) in step so the countdown stays right.
- **Names & wording** — search for `Tania` / `little fairy`.
- **RSVP fallback email** — search for `RSVP_FALLBACK_EMAIL`.
- **Colors** — the `:root { … }` block at the top of the CSS holds the
  whole palette.

## Putting it online

The site is served by GitHub Pages from the `main` branch — every push to
`main` redeploys it.
