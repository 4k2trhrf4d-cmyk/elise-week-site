# Set up answer history sync

This saves Elise's practice answers to a Google Sheet, so Dad can see the same history on another device.

The site password and the sync token are different. Keep the token private. Do not put it in GitHub.

## 1. Make the sheet

1. Open Google Sheets.
2. Click Blank spreadsheet.
3. Name it Elise practice history.

## 2. Add the script

1. In that sheet, click Extensions, then Apps Script.
2. Delete the starter code.
3. Open `apps-script/Code.gs` from this project and paste all of it into the Apps Script editor.
4. Click Save.

## 3. Set the token

1. In Apps Script, click the gear icon for Project Settings.
2. Under Script Properties, click Add script property.
3. Property name: `SYNC_TOKEN`
4. Value: a long password you choose. Do not use the Elise's Week page password.
5. Click Save script properties.

## 4. Deploy the web app

1. Click Deploy, then New deployment.
2. Click the gear next to Select type and choose Web app.
3. Description: Elise history.
4. Execute as: Me.
5. Who has access: Anyone.
6. Click Deploy.
7. Click Authorize access and allow the script to use the sheet.
8. Copy the Web app URL. It ends with `/exec`.

## 5. Turn sync on

On each device, open Elise's Week, tap Dad view, and paste the Web app URL and the token into Sync. Tap Save sync.

You can also open this kind of link once on Elise's device:

`https://4k2trhrf4d-cmyk.github.io/elise-week-site/#sync=WEB_APP_URL&token=YOUR_TOKEN`

Replace `WEB_APP_URL` and `YOUR_TOKEN`. The page saves them and then hides the link.

## 6. Check it

1. Answer one practice problem.
2. Open the Google Sheet. A row should appear on the Attempts sheet.
3. Open Dad view, then History. The answer should show there.

If the phone is offline, answers stay on the device and send later when it is online again.
