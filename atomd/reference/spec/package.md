# Package

Source, an NSH project:

```
my-plugin/
  nsh.json        NSH app: id, version, build; capabilities written by atomd
  manifest.json   atomd manifest
  App.tsx         entry
```

A plugin is a folder `<id>/` in `<data>/atomd/plugins/` or
`<vault>/.atomd/plugins/`, in one of two layouts.

A signed release, what the community registry installs:

```
<id>/
  manifest.json        registry and install index
  plugin.nshpkg        `nsh publish`, by a release key atomd's root certified
  components.nshpkg    only a plugin that draws in atomd's own engine: the
                       NSH extension its `components` part is built into,
                       signed by the same key for its own id
```

atomd verifies the package against its plugin root
(`Q8yQYCb2L2RcvxwltZAVi2uFzadmqvIZrQEnM79zS0Q=`, key id
`593282881a9b3e2d`) with an NSH trust store in `<data>/atomd/trust/`:
certificate, signature, hashes, revocations, and no build older than one
it ran before. Its app id must be `dev.atomd.plugin.<id>` and its
`app.version` the manifest's `version`. Every signed package must carry
`manifest.json` as an asset at `manifest.json` or `assets/manifest.json`.
The manifest is signed content. atomd uses it at runtime and rejects releases
whose outer manifest differs. Import the generated `"./atomd/assets"` (or
`"./manifest.json?url"` and each other asset by hand) in the entry that
`nsh publish` builds (the `nsh.json` `entry` or `App.tsx` by default), including
for panel-only releases. Use a path relative to that entry if it lives in a
subdirectory. Assets are written to `<data>/atomd/plugin-assets/`. The
build is accepted (older builds refused from then on) once its engine has
started.
If the signed package changes after discovery, atomd refuses to start its code until you reload plugins.

A development folder, what `nsh build` writes:

```
<id>/
  manifest.json
  bundle.js            ┐
  capabilities.json    ├ `nsh build . -o <id>`
  app.json             ┘
```

These are unsigned. atomd loads them only in **Developer mode** (Settings →
Plugins) and labels them "Unsigned · development". With it off, the plugin
is listed but can't be turned on. `app.json`'s id (and `nsh.json`'s, if
present) must be `dev.atomd.plugin.<id>`. `bundle.js` is loaded as source.
Bytecode (`bundle.nshc`) is trusted input in NSH and is never loaded from a
plugin folder.

A folder with both is a signed release. A folder that breaks a rule is
skipped, and Settings says why.
