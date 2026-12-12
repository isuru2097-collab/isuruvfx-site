# Isuru VFX Studio — Recovery / New PC setup

**Download:** [IsuruVFX-Studio-Setup.exe](IsuruVFX-Studio-Setup.exe) → "Download raw file"

## අලුත් computer එකකට / format කරාට පස්සේ

1. `IsuruVFX-Studio-Setup.exe` download කරලා double-click කරන්න.
   (Windows "protected your PC" කිව්වොත්: **More info → Run anyway**)
2. Folder එක තෝරන්න (default එක හරි). දැනටමත් install කරලා නම් ඒ folder එකම (උදා: `E:\Claude web`).
3. කළු window එකේ:
   - **1** — website එක GitHub එකෙන් download වෙනවා (internet ඕන, ~400 MB)
   - **2** — USB එකේ තියෙන `IsuruVFX-Backup-....zip` එකෙන් restore කරනවා (Inbox / Master keys, registrations ඔක්කොම එනවා)
4. Desktop එකේ **Isuru VFX Studio** icon එක එනවා. Open කරලා ඒ folder එක select කරන්න.
5. **Studio → Tools → GitHub setup** — GitHub token එක එක පාරක් දාන්න (security නිසා token එක GitHub එකේ නෑ).

දැනට තියෙන website එක, backups, data **කවදාවත් delete වෙන්නේ නෑ**.

## English

1. Download `IsuruVFX-Studio-Setup.exe` and run it (SmartScreen: More info → Run anyway).
2. Pick the install folder (or the existing one, e.g. `E:\Claude web`, to update).
3. In the console window choose **1** = download the website from GitHub, or **2** = restore a backup ZIP.
4. Open **Isuru VFX Studio** from the desktop and select that folder.
5. Studio → Tools → GitHub setup: enter the GitHub token once.

Secrets (GitHub / Netlify tokens, FTP password, Inbox / Master keys) are never stored on GitHub — they come back from the backup ZIP, or you type them again.

`desktop/` in this repository holds the full desktop Studio (scripts and tools) that Setup downloads; it is not part of the public website.
