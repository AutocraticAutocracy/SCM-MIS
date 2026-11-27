# Autocracy Purchase MIS dashboard: putting it live on Vercel

A password-protected web page. The admin uploads the FOCUS purchase exports;
everyone with the team password sees the same Purchase MIS pages.

## What is in this folder

| Item | What it is |
| --- | --- |
| `public/` | The dashboard: `index.html`, its scripts, styles and the logo |
| `api/app.js` | The server part: checks the password, serves the report layouts, stores and serves the data |
| `lib/boards.js` | The approved report layouts. Sent only after sign-in |
| `package.json` | Tells Vercel which storage library to install |
| `vercel.json` | Asks search engines not to index the page |

## Two passwords

| Setting | Who uses it | What it allows |
| --- | --- | --- |
| `TEAM_PASSWORD` | Purchase team and management | View every page, download templates |
| `ADMIN_PASSWORD` | You | The same, plus upload FOCUS exports and switch between saved uploads |

They must be different. Make both long. Changing either one signs everyone out.

## Steps

### A. Put the files on GitHub
1. Sign in at github.com.
2. Create a new repository named `autocracy-purchase-mis`. Choose **Private**. Create it.
3. On the empty repository page, choose "uploading an existing file".
4. Drag in the contents of this folder: the `api`, `lib` and `public` folders, `package.json`,
   `vercel.json` and this README. Commit the changes.

### B. Create the Vercel project
5. Sign in at vercel.com with "Continue with GitHub".
6. Add New > Project. Import `autocracy-purchase-mis`.
7. Framework Preset: **Other**. Leave the build settings empty.
8. Under Environment Variables add `TEAM_PASSWORD` and `ADMIN_PASSWORD`.
9. Deploy.

### C. Add private storage
10. In the project, open the Storage tab. Create a **Blob** store.
11. Choose **Private** access. This cannot be changed later; the dashboard only works with Private.
12. Connect the store to this project, for all environments.
13. Deployments > latest > Redeploy, so the project picks up the storage.

### D. Load the data
14. Open the project's link (ending in `.vercel.app`) and sign in with the admin password.
15. Open **Admin > Upload & data health** and drop in the nine FOCUS exports. Check the table, then
    choose "Save as current data for everyone".
16. Share the link and the team password.

## Every month
Export the nine FOCUS reports and upload them on Upload & data health. You can upload one file
or all of them; files you don't upload keep their last figures. The Templates page has the exact
format of each export for anyone filling data by hand.

## Updating the dashboard later
Replace the changed files in GitHub (usually files in `public/`). Vercel republishes by itself in
about a minute. Stored data is not affected.

## If something goes wrong
| What you see | Likely cause |
| --- | --- |
| "The passwords are not set up yet" | Step 8 was skipped, or the project was not redeployed after adding them |
| Sign-in works but data does not save or load | Storage is not connected (steps 10 to 13), or the store was created as Public |
| "That password is not right" | Check for spaces before or after the password in Vercel's settings |

## Limits to know
- One shared team password: anyone who has it sees everything. No per-person logins.
- A short delay after a wrong password, but no lock-out. Use long passwords.
- The page's scripts can be downloaded by anyone with the link. They hold no purchase data;
  data and report layouts are sent only after sign-in.
- Vercel's free Hobby plan is for non-commercial use.
