# Activation

A plugin that is on does not start with atomd. Its engine starts the first
time it is used: when something addressed to it happens. Its
contributions say what that is, so most plugins list nothing:

| Event | Happens when |
|---|---|
| `onCommand:<command id>` | one of its commands runs: palette, hotkey, menu, ribbon, toolbar |
| `onView:sidebar` | its sidebar is shown |
| `onView:<view id>` | a tab of its view opens, or is restored with the workspace |
| `onLanguage:<language>` | a code block of its language is drawn |
| `onEmbed:<extension>` | an embed of its file type needs drawing |
| `onView:settings` | its custom settings page is shown |
| `onSuggest:<suggest id>` | its trigger is typed |
| `onCall` | another plugin calls one of its methods (`contributes.api`, API 1.22) |
| `onUri` | an external `atomd://plugin/<id>/<action>` link names one of its declared URI actions (API 1.25) |

The event that started it is then delivered: the command a plugin starts
for is the first `atomd.command` it hears. Settings shows it as "Starts
when used" until then.

`"activation": ["onStartup"]` starts it with atomd instead. List it only
when the plugin must hear what isn't addressed to it from launch on:
`editor.changed`, `editor.edited`, `vault.changed` and `settings.changed` go
only to plugins that run. One that starts later reads what it needs
(`editor.read`, `settings.get`) when it does.

Other entries (`onCommand:…` and the rest above) are accepted and change
nothing: atomd derives them. Anything else, or more than 64 entries, skips
the plugin with the reason in Settings. An older atomd ignores the field
and starts every plugin that is on at launch.
