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
| `https://github.com/<repo>/releases/download/<version>/manifest.json`, `…/plugin.nshpkg`, `…/components.nshpkg` | a release |
| `<registry>/hosted/<id>/…` | a hosted plugin's source, README and icon |
| `https://github.com/<registry repo>/releases/download/<id>@<version>/manifest.json`, `…/plugin.nshpkg`, `…/components.nshpkg` | a hosted plugin's release |

**Hosted plugins** have no repo of their own: their source lives in the
registry under `hosted/<id>/` and their entry is
`{id, name, author, description, hosted: {version, owner}}`. The registry's
CI builds them with the official build tool and signs them with its own
release key, which the root certifies once for every plugin
(`dev.atomd.plugin.*`, `certs/hosted.cert`). Authors send them with
`atomd plugin publish` (`docs/custom-blocks.md`, 第 3 期). The mirror serves
them at `<mirror>/hosted/<id>/releases/<version>/<file>`. Apps older than
hosted entries skip them.

- **Who signs** (`distribution.rs` `signer`, `check_signer`): an entry with
  `repo` installs only a package whose key is certified for plugins by name
  (its own key); a hosted entry only one signed by the key certified for
  `dev.atomd.plugin.*` (the registry's); any other certificate (`*`, other
  patterns) signs no registry plugin. An installed plugin is only replaced
  by a package of the same signer, so a registry or mirror that lists it the
  other way can't switch it. The registry keeps one id hosted or
  independent, never both.
- **Install**: atomd reads the latest manifest (refusing one that needs a
  newer atomd), downloads the release's files, verifies the package,
  its ids, version and signer, then moves the folder into
  `<data>/atomd/plugins/<id>/` whole. It starts off. A manifest with a
  `components` part brings `components.nshpkg` as well, verified the same
  way for its own id and the plugin's version and signed by the same key;
  atomd then writes it where NSH loads extensions from and says the blocks
  come at the next launch (`docs/plugin-components.md` 6). On a phone,
  where NSH has no extension packages, it is neither downloaded nor
  installed.
- **Update**: offered when the latest version is newer than the installed
  signed release. Changed permissions wait to be allowed (above).
- **Uninstall**: removes `<data>/atomd/plugins/<id>/` (never a vault's
  plugins), its approval and its staged components part (gone at the next
  launch too). `plugin-data/<id>` stays.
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
  repos/<owner>/<name>/releases/<version>/components.nshpkg   (with a components part)
  hosted/<id>/manifest.json
  hosted/<id>/releases/<version>/manifest.json
  hosted/<id>/releases/<version>/plugin.nshpkg
  hosted/<id>/releases/<version>/components.nshpkg            (with a components part)
```

Debug builds also trust the roots in `ATOMD_PLUGIN_ROOTS` (base64 public
keys, comma separated), for tests.
