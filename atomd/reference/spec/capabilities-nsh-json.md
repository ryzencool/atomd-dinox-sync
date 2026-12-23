# Capabilities (nsh.json)

```json
"capabilities": {
  "host": ["atomd.editor.read", "atomd.vault.edit", "atomd.view.render"],
  "process": { "execute": ["codex"] }
}
```

atomd writes them: `atomd plugin check --fix`, `atomd plugin new` and
`atomd plugin build` set `capabilities` to every host call the code makes,
by its literal name (the names atomd grants for the manifest's
contributions too, which `nsh test` needs listed), plus the manifest's
`grants`. `grants` holds what the code can't show, in this shape: a host
call whose name is computed, an exact
[inter-plugin grant](#plugins-calling-plugins), and `process`, `fs`,
`network`, `clipboard`, `picker` or `webview`:

```json
"grants": {
  "host": ["atomd.plugins.call:dev.atomd.plugin.tasks:query"],
  "process": { "execute": ["codex"] }
}
```

`check` warns `capability/grant` for an entry in `nsh.json` that neither
the code nor `grants` explains; `--fix` moves it into `grants`. A build
writes `nsh.json` itself unless such an entry is there.

- `host`: the atomd API the plugin calls, by name or prefix
  (`atomd.vault.*`), or `true` for all prefix-grantable calls. Declare
  `atomd.vault.delete`, `atomd.workspace.apply`, `atomd.editor.willPaste`,
  `atomd.vault.setTask` and `atomd.commands.run` by name.
  Use exact entries for [inter-plugin call and listen permissions](#plugins-calling-plugins).
- `process`, `fs`, `network`: NSH's standard capabilities.
- `clipboard`: `true` to read and write the clipboard (`Clipboard` of `nsh`).
- `picker`: `true` to show the system's pickers in its panels (`Picker` of
  `nsh`: photos, files, folders). The plugin gets only what the user picks.
- `webview`: web views in its panels. `{}` shows HTML the plugin hands
  them (`<WebView html={…}>`) and no web page; `{"hosts": [...]}` also
  shows the pages of those hosts. What a web view shows is the web
  content's: its images and scripts reach any website, which Settings
  tells the user.

When the user turns a plugin on, Settings lists what it declares, and
atomd records that declaration as approved. atomd's grant is that
declaration, with these limits:
- `host` is cut down to the names below, plus `atomd.settings.get` and `atomd.settings.set` when it has settings;
- `webview` is cut down to its `hosts`: never trusted input, an origin
  added while it runs, or the camera and microphone;
- `windows`, `application` and `openUrl` are never granted.

A plugin that is on but declares something else than was approved (an
update, a rebuild) isn't started: Settings shows what is new and an
**Allow** button, which approves the new declaration and starts it.
Two things a plugin may do only once the user said yes while it runs,
asked the first time it tries: record other apps' sound
(`atomd.recording.start` with `system` or `both`) and keep a tab above
other apps' windows (`atomd.view.popOut {onTop}`). The answers are
kept in `plugins.json` (`grants`, `{"meet": ["recordOthers", "onTop"]}`).
Turning the plugin off revokes the grant, forgets the approval and these
answers. Child processes get `HOME`,
`TMPDIR`, `LANG` and atomd's `PATH`. On macOS that `PATH` includes
`/opt/homebrew/bin`, `/usr/local/bin` and `~/.local/bin`. Other variables
reach a child only when listed in `process.env`; Settings shows them.
