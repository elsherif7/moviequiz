# MovieMatch Quiz

A 10-question quiz site in the MovieMatch style. The student enters full name + ID number, answers 10 questions, and sees the score and an answer review. The result is saved in a database, and the doctor opens `admin.html` to see every student.

Files: `index.html` (students) · `admin.html` (doctor) · `questions.js` (the 10 questions) · `config.js` (settings) · `supabase_setup.sql` (database).

GitHub Pages cannot store data by itself, so the results go to a free **Supabase** database. No server to run.

## 1. Create the database (5 minutes, once)

1. Go to https://supabase.com, sign up (free), **New project**. Wait until it is ready.
2. Choose a doctor password and generate the SQL with it:
   `node make-sql.js "your-doctor-password"`
   (no Node? open `supabase_setup.sql` and replace `CHANGE-THIS-PASSWORD` with your password).
3. In Supabase: **SQL Editor > New query**, paste the whole `supabase_setup.sql`, press **Run**. It should say "Success".
4. In Supabase: **Project Settings > API**. Copy the **Project URL** and the **anon / publishable key**.
5. Paste them into `config.js`:
   ```js
   supabaseUrl: "https://xxxx.supabase.co",
   supabaseKey: "eyJ...",
   ```
   The anon key is safe to publish. Nobody can read or write the table directly. The only things the public can do are: check an ID, submit once per ID, and the score is calculated on the server with a secret answer key.

## 2. Put it on GitHub Pages

1. New GitHub repository (public). Upload all files in this folder (keep `images/`).
2. **Settings > Pages > Deploy from a branch > `main` / root > Save**.
3. After a minute:
   - Students: `https://<username>.github.io/<repo>/`
   - Doctor: `https://<username>.github.io/<repo>/admin.html` (asks for the password)
4. Make a QR code of the students' link.

## 3. Before the presentation

Open the students' link, take the quiz yourself with a fake ID, then open `admin.html` and check that you appear. (To remove test rows: Supabase > Table Editor > `quiz_results` > delete the row.)

## After the quiz

`admin.html` shows each student's name, ID, score, which questions were right (green) or wrong (red), time and date. You can search, sort, **Download CSV** (opens in Excel) or **Print**.

## Changing questions

Edit `questions.js` (4 options each, `answer` = index of the correct one, 0 to 3), then run `node make-sql.js "your-doctor-password"` and run the new SQL again in Supabase. The score is checked against the key in the database, so the two must match.

## Demo mode

While `config.js` has no Supabase details, results are kept only in the same browser. Good for testing; not for the real quiz.
