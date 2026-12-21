# Link previews

`contributes.linkPreview` previews links in the card hovering one
shows: an issue's title and state, a page's summary. A link to a note
previews the note, as without plugins; the plugin previews the others.

```json
"linkPreview": { "pattern": "^https://github\\.com/" }
```

- `pattern` (required; `flags: "i"` as `editorPaste`'s) the link's target
  must match. The first running plugin (by id) whose pattern matches is
  asked: `atomd.link.preview {seq, href, path}`, `path` the note the link
  is in.
- It answers `atomd.link.preview {seq, title?, spec}`: a UI spec, as
  a view's (at most 200 elements), `null` for no preview.
  The card shows them under `title` (200 characters at most); controls in
  them send `atomd.view.action` with `view: "linkPreview"`.
- `linkPreview(fn)` from `"atomd"` answers them: `fn` gives `{title?,
  body}` (`body` in JSX) or `null`.
- An answer to a link the card no longer shows is dropped. atomd keeps the
  last 32 previews, so hovering the link again asks nothing; they go when
  the plugin stops.
