# Distribution

The community registry is
`https://raw.githubusercontent.com/ryzencool/community-plugins/main`
(`ATOMD_PLUGIN_REGISTRY` names another). Network calls run in the
background; offline, atomd keeps working with what it has.

**Download source** in Settings → Plugins defaults to **Automatic**. It reads
the registry's mirror in mainland China first,
`https://qns3.chatgo.pro/atomd/plugins` (Qiniu, laid out like a folder
registry, below). The registry's CI fills it on every merge and every 30
minutes, so a new release reaches it within half an hour. Then GitHub raw
files, jsDelivr, GitHub release assets, and the comma-separated bases in
`ATOMD_PLUGIN_MIRRORS`. A release mirror serves
`<base>/<owner>/<repo>/releases/<version>/<file>`. `revocations.json` is read
from GitHub first and the mirror last, so a mirror that falls behind can't
hold back a revocation. **GitHub** pins the GitHub sources. A custom URL pins
release downloads to that base and keeps automatic fallback for the other
files. Every package is verified whichever source served it.

| URL | What |
|---|---|
| `<registry>/plugins.json` | `[{id, name, author, description, repo}]`, in Settings → Plugins → Browse community plugins |
| `<registry>/revocations.json` | an NSH revocation list signed by the root (`nsh revoke`) |
| `https://raw.githubusercontent.com/<repo>/HEAD/manifest.json` | the latest version |
| `https://github.com/<repo>/releases/download/<version>/manifest.json`, `…/plugin.nshpkg` | a release |

- **Install**: atomd reads the latest manifest (refusing one that needs a
  newer atomd), downloads the release's two files, verifies the package,
  its ids and version, then moves the folder into
  `<data>/atomd/plugins/<id>/` whole. It starts off.
- **Update**: offered when the latest version is newer than the installed
  signed release. Changed permissions wait to be allowed (above).
- **Uninstall**: removes `<data>/atomd/plugins/<id>/` (never a vault's
  plugins) and its approval. `plugin-data/<id>` stays.
- **Revocations**: at launch atomd applies the list cached in
  `trust/revocations.json`, then fetches the registry's. A revoked package
  or release key fails verification: the plugin isn't loaded and Settings
  says why.

`ATOMD_PLUGIN_REGISTRY` may also be a folder (or a `file://` URL), with the
repos in it:

```
<registry>/
  plugins.json
  revocations.json
  repos/<owner>/<name>/manifest.json
  repos/<owner>/<name>/releases/<version>/manifest.json
  repos/<owner>/<name>/releases/<version>/plugin.nshpkg
```

Debug builds also trust the roots in `ATOMD_PLUGIN_ROOTS` (base64 public
keys, comma separated), for tests.
