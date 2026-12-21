# Skills for the agent

A plugin may carry skills, as a pi package does: instructions
atomd's agent reads when a task matches, in the [Agent Skills](https://agentskills.io)
format. Name a folder of the plugin; each folder in it (at any depth up to
four) holding a `SKILL.md` is one skill, the files beside it with it.

```json
"contributes": { "skills": "skills" }
```

```
skills/
  weekly-review/
    SKILL.md          # ---\nname: weekly-review\ndescription: …\n---\n\n# Weekly review …
    references/format.md
```

- The agent uses them while the plugin is on; turned off, they are gone.
  Settings → AI → Skills lists them with the plugin's name.
- A plugin of skills alone runs no code and needs no `nsh.json` or build.
  A plugin of features may ship a skill for its own workflow (how to use
  its commands and agent tools together).
- One name, one skill: atomd's own, then the vault's, the user's
  (`~/.agents/skills`), then plugins'. A skill passed over is shown so in
  Settings.
- Text files only reach the agent (at most 32 skills, 64 files each,
  256 KB a file). atomd's agent never runs a skill's scripts.
- `atomd plugin check` checks each `SKILL.md`: `name` (lowercase letters,
  digits and hyphens, at most 64, the folder's name), `description` (what
  it does and when to use it, at most 1024 characters), instructions after
  the front matter. Publishing sends the folder with the rest of the source.
