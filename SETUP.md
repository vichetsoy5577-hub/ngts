# Put the NGTS exercise site online

## 1. Connect the Google Sheet (about 5 minutes, on a computer)
1. Open the Google Sheet "NGTS Student Exercises".
2. Click Extensions > Apps Script.
3. Delete the code you see, then paste everything from the file Code.gs. Click Save.
4. Click Deploy > New deployment. Click the gear next to "Select type" and choose Web app.
5. Set "Execute as" to Me, and "Who has access" to Anyone. Click Deploy.
6. Google asks you to allow access. Choose your account. If it says the app isn't verified, click Advanced, then "Go to ... (unsafe)". This is your own script, so it's safe.
7. Copy the Web app URL (it ends in /exec) and send it to Claude.

Students create their own account on the website (name, grade, class, username and password). If a student forgets the password, open the Teacher page, tap the Students tab and reset it.

## 2. Teacher page
- The teacher code is in the Settings tab of the sheet. Change it any time.
- Open the website, scroll to the bottom and tap Teacher to grade written answers and download results.

## 3. Changing exercises
- Edit the Exercises and Questions tabs. The Read me tab explains each column.
- After you change the Apps Script code, use Deploy > Manage deployments > Edit > New version, so the same URL keeps working.
