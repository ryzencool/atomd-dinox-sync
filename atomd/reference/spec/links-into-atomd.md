# Links into atomd

atomd claims the `atomd://` scheme, as Obsidian `obsidian://`:

| Link | |
|---|---|
| `atomd://open?file=<path>` | Opens the note `path` (vault-relative, `.md` optional) in a new tab. `line=<n>` (1-based) or `heading=<text>` scrolls to it. `vault=<folder name or absolute path>` names a vault atomd has opened on this device; atomd switches to it first |
| `atomd://search?query=<text>` | Opens the quick switcher with `text` |
| `atomd://plugin/<id>/<action>?<query>` | Reaches plugin `id`, below |

Open and search links do not write notes or files (opening
one changes the open tabs, as opening a note does): a missing note, an
unknown vault or a malformed link (a `%` not followed by two hex digits,
an escape that isn't UTF-8) only shows a notice. A plugin's link starts
the plugin, which then does what its permissions allow. Values are percent-decoded;
a key given twice keeps the last. At most ten links a second are taken.

A plugin takes links with `contributes.uri`:

```json
"uri": { "actions": ["callback"] }
```

`actions`: at most 64, each 1 to 64 of `a-z`, `0-9`, `-`. They are part of
what the user approves when turning the plugin on. A link
`atomd://plugin/<id>/<action>?…` of a declared action sends the plugin
`atomd.app.uriOpened {action, query, url}` (`query` the decoded keys and
values), starting it first if it waits to be used (activation `app.onUriOpened`).
A link of an action it didn't declare, or to a plugin that is off or not
approved, reaches no one and shows a notice.

Atomd Web Clipper uses `atomd://clip?request=<uuid>` to import Markdown.
The clipboard must hold a matching `atomd-web-clipper/1` payload. A short
clip may supply that payload in the link and is confirmed in Atomd.
The clip can target the active vault or one previously opened in Atomd.

On phones, clips also arrive without a link. The share sheet (Share →
atomd, iOS `mobile/share`, Android `mobile/android-share`) and the Safari
extension write the same payload to `WebClipInbox/<request>.clip`: in the
App Group on iOS, in Atomd's own folder on Android. Atomd imports them
when it starts or returns to the foreground, and on Android as soon as
the sheet saves. On Android, Atomd also appears in the text selection
menu ("Save to atomd").

**OAuth.** Register `atomd://plugin/<id>/callback` as the redirect URI,
open the provider's sign-in page with `atomd.app.openUrl`, and take the
code (with the `state` you sent, checked) from `atomd.app.uriOpened`. Use
PKCE: any app can open an `atomd://` link, so the code alone proves
nothing. `"atomd"` has `app.onUriOpened(action, fn)`.
