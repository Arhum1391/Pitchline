# UI Snapshot — "Classic" (light editorial turf theme)

Exact copy of the client UI taken on 2026-12-24 before the "flashy" redesign.

Contents of `classic/` mirror `client/`:
- `classic/src/`        -> `client/src/`
- `classic/public/`     -> `client/public/`
- `classic/index.html`  -> `client/index.html`

## Restore (PowerShell)

```powershell
Remove-Item -Recurse -Force d:\AWT\client\src, d:\AWT\client\public
Copy-Item -Recurse -Force d:\AWT\ui-backup\classic\src    d:\AWT\client\src
Copy-Item -Recurse -Force d:\AWT\ui-backup\classic\public d:\AWT\client\public
Copy-Item -Force          d:\AWT\ui-backup\classic\index.html d:\AWT\client\index.html
```

Backend (`server/`) is unaffected by either UI.
