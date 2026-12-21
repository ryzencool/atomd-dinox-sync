# Activation

A plugin that is on does not start with atomd. Its engine starts the first
time it is used: when something addressed to it happens. Its
contributions say what that is, so most plugins list nothing:

| Event | Happens when |
|---|---|
| `onCommand:<command id>` | one of its commands runs: palette, hotkey, menu, ribbon, toolbar |
| `onView:<view id>` | a tab of its view opens, or is restored with the workspace |
| `onLanguage:<language>` | a code block of its language is drawn |
| `onEmbed:<extension>` | an embed of its file type needs drawing |
| `onBlock:<block id>` | one of its blocks (`contributes.blocks`) is shown in a table's view or a note |
| `onExport:<exporter id>` | the user exports a note as one of its file types (`contributes.exporters`) |
| `onView:settings` | its custom settings page is shown |
| `onSuggest:<suggest id>` | its trigger is typed |
| `onCall` | another plugin calls one of its methods (`contributes.api`) |
| `app.onUriOpened` | an external `atomd://plugin/<id>/<action>` link names one of its declared URI actions |
| `vault.onAttached` | files it hears of (`contributes.attachments`) are pasted, dropped or picked into a note |
| `onEditorMark:<mark id>` | one of its `editorMarks` with `press` is pressed |

The event that started it is then delivered: the command a plugin starts
for is the first `atomd.commands.invoked` it hears. Settings shows it as "Starts
when used" until then.

`"activation": ["onStartup"]` starts it with atomd instead. List it only
when the plugin must hear what isn't addressed to it from launch on:
`editor.fileChanged`, `editor.edited`, `vault.changed` and `settings.changed` go
only to plugins that run. One that starts later reads what it needs
(`editor.read`, `settings.get`) when it does.

Other entries (`onCommand:…` and the rest above) are accepted and change
nothing: atomd derives them. Anything else, or more than 64 entries, skips
the plugin with the reason in Settings. An older atomd ignores the field
and starts every plugin that is on at launch.
