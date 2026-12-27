# CryoConvert

An offline unit converter for mechanical and cryogenic engineering, SI and US customary. It installs on iPhone and Android from a web link. No account, ads, tracking or outside requests.

**Verify critical calculations independently** before using them for design, safety, custody transfer or purchasing.

## 1. Publish it on GitHub Pages (about 10 minutes, once)

You need a free account at github.com and a computer.

1. Unzip `cryoconvert.zip`. Open the `cryoconvert` folder so you can see `index.html`, `sw.js` and the other files.
2. On github.com, click **+** at the top right, then **New repository**.
3. Name it `cryoconvert`. Choose **Public**. (Free accounts can only use Pages with public repositories.) Click **Create repository**.
4. On the next page, click the link **uploading an existing file**.
5. Select everything *inside* the `cryoconvert` folder and drag it onto the page. Include the subfolders `css`, `fonts`, `icons`, `js`, `tests` and `tools`. Do not drag the outer folder itself, because `index.html` must be at the top level.
6. Wait for the file list to finish, then click **Commit changes**.
7. Click **Settings**, then **Pages** in the left sidebar.
8. Under **Build and deployment**, set **Source** to **Deploy from a branch**. Set the branch to **main** and the folder to **/ (root)**. Click **Save**.
9. Wait a minute or two and refresh. The page shows your address:
   `https://YOUR-USERNAME.github.io/cryoconvert/`

Open that address once. That is the link to share.

## 2. Install it on a phone

**iPhone or iPad**

1. Open the link in **Safari**.
2. Tap **Share**. On iOS 26 it may be under the **…** button.
3. Scroll down and tap **Add to Home Screen**.
4. If you see **Open as Web App**, leave it on. Tap **Add**.
5. Open CryoConvert from the Home Screen once while you still have a connection.

Add your favorites after installing. The installed app keeps its own settings, separate from Safari.

**Android**

1. Open the link in **Chrome**.
2. Tap **Install** on the CryoConvert page. If it is not there, tap the **⋮** menu, then **Install app** or **Add to Home screen**.
3. Open it once while you still have a connection.

**Check offline use:** open **About** in the app. It should say "Ready to use offline". Then turn on airplane mode and open the app again.

## 3. Release an update

1. Change the files you want to change.
2. Open `sw.js` and raise the version number near the top, for example from `'1.0.0'` to `'1.0.1'`. **Phones only notice an update if this number changes.**
3. If you added a new file, add its name to the `FILES` list in `sw.js`.
4. If you have Node.js, run the tests (see below).
5. In your repository, click **Add file**, then **Upload files**. Drag in the changed files, keeping any subfolder, and click **Commit changes**. For a small edit, you can instead open the file on GitHub and click the pencil.
6. GitHub can take up to about 10 minutes to serve the new files.

The next time someone opens the app with a connection, it downloads the new version and shows **A new version is ready**. They tap **Update now**. If they ignore it, the update applies after they fully close the app and open it again. Settings and favorites are kept.

## 4. Run the tests

- **In a browser:** open `https://YOUR-USERNAME.github.io/cryoconvert/tests/`
- **On a computer with Node.js 18 or later:** run `node tests/run.mjs`, or `node tests/run.mjs --list` to see every check.

The latest results are in `TEST-RESULTS.txt`.

## 5. If something goes wrong

| Problem | Fix |
|---|---|
| The address shows "404" | Wait a few minutes. Then check that `index.html` is at the top level of the repository, not inside another folder. |
| The page has no styling | The subfolders did not upload. Upload `css`, `js`, `fonts` and `icons` again. |
| "Not saved for offline use yet" | Open the app once more with a connection. If it stays, a file is missing: compare the repository with the `FILES` list in `sw.js`. |
| Phones do not get an update | Check that the version number in `sw.js` changed. |

## What is in the folder

| File | Purpose |
|---|---|
| `index.html`, `css/`, `fonts/`, `icons/` | The page, its look and the app icons |
| `manifest.webmanifest` | Tells phones the app name and icons |
| `sw.js` | Offline use and updates. Holds the version number |
| `js/units.js` | Every unit and factor |
| `js/fluids.js`, `js/fluid-data.js` | Gas and liquid densities |
| `js/convert.js`, `js/state.js`, `js/app.js`, `js/about.js`, `js/theme.js` | Conversion, saved settings, screens |
| `tests/` | Automated tests |
| `tools/make_fluid_tables.py` | Rebuilds the density tables. Not needed for normal use |

## Sources

- NIST SP 811, Guide for the Use of the International System of Units, Appendix B: https://www.nist.gov/pml/special-publication-811
- NIST Chemistry WebBook, SRD 69, fluid properties: https://webbook.nist.gov/chemistry/fluid/
- CoolProp (MIT licence), used to generate the density tables: http://www.coolprop.org/
- Airgas MCM-562, Converting Units of Measure for Gas (2023): https://newemarket.airgas.com/mcm-562.pdf
- 2021 Seattle Fire Code, Appendix G, Table G101.2: https://seattle.gov/documents/Departments/SDCI/Codes/SeattleFireCode/2021SFCAppendixG.pdf

The Barlow typeface is included under the SIL Open Font License (`fonts/OFL-LICENSE.txt`).
