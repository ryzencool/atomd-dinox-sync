# Manifest schema

```json
{
  "$defs": {
    "AgentCommandSpec": {
      "description": "A `/` command of the chat (`contributes.agentCommands`): typed as the\nmessage's first word, it goes to the plugin, not the model.",
      "properties": {
        "description": {
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ]
        },
        "name": {
          "description": "`[a-z][a-z0-9-]*`, at most 32, typed after `/`.",
          "type": "string"
        }
      },
      "required": [
        "name"
      ],
      "type": "object"
    },
    "AgentModelSpec": {
      "description": "A model of a plugin's provider.",
      "properties": {
        "context": {
          "default": null,
          "description": "Its context window, in tokens (128000 when left out): when the\nconversation is summarized.",
          "format": "uint32",
          "minimum": 0,
          "type": [
            "integer",
            "null"
          ]
        },
        "id": {
          "description": "What the plugin is told: 1 to 128 bytes, no `/`.",
          "type": "string"
        },
        "name": {
          "default": null,
          "type": [
            "string",
            "null"
          ]
        },
        "reasoning": {
          "default": false,
          "description": "It thinks: the agent's thinking setting is passed on.",
          "type": "boolean"
        },
        "vision": {
          "default": false,
          "description": "It reads images.",
          "type": "boolean"
        }
      },
      "required": [
        "id"
      ],
      "type": "object"
    },
    "AgentProviderSpec": {
      "description": "Models the plugin answers for (`contributes.agentProviders`; pi's\n`registerProvider`): they join the agent's model picker, and the\nplugin writes their replies (`provider` hook), reaching any service it\nmay (its own keys, OAuth, a local runtime). They all call tools.",
      "properties": {
        "id": {
          "description": "`[a-z][a-z0-9-]*`, at most 32.",
          "type": "string"
        },
        "models": {
          "items": {
            "$ref": "#/$defs/AgentModelSpec"
          },
          "type": "array"
        },
        "name": {
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ],
          "description": "Its name in the picker; `id` when left out."
        }
      },
      "required": [
        "id",
        "models"
      ],
      "type": "object"
    },
    "AgentSpec": {
      "description": "An agent a plugin answers chats with (`contributes.agents`).",
      "properties": {
        "icon": {
          "default": "",
          "description": "An icon name atomd knows.",
          "type": "string"
        },
        "id": {
          "description": "`[a-z0-9-]+`, once in the plugin.",
          "type": "string"
        },
        "title": {
          "$ref": "#/$defs/LocalizedText",
          "description": "Its name in the chat's agent picker."
        }
      },
      "required": [
        "id",
        "title"
      ],
      "type": "object"
    },
    "AgentToolSpec": {
      "description": "A tool the agent may call, run by the plugin (`contributes.agentTools`).",
      "properties": {
        "description": {
          "description": "What the model reads of it: what it does, when to call it.",
          "type": "string"
        },
        "name": {
          "description": "What the model calls it: `[a-z][a-z0-9_]*`, at most 64, not one of\natomd's own ([`BUILTIN_TOOLS`]).",
          "type": "string"
        },
        "parameters": {
          "default": {
            "properties": {},
            "type": "object"
          },
          "description": "Its arguments, a JSON Schema of an object."
        },
        "sequential": {
          "default": false,
          "description": "The calls of its batch run one at a time.",
          "type": "boolean"
        },
        "title": {
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ],
          "description": "Its name on the call's card; `name` when left out."
        },
        "writes": {
          "default": false,
          "description": "It changes things: the user is asked first, as for atomd's own\nchanges (Settings → AI → Agent, permissions).",
          "type": "boolean"
        }
      },
      "required": [
        "name",
        "description"
      ],
      "type": "object"
    },
    "AttachmentsSpec": {
      "description": "`contributes.attachments`: the files pasted, dropped or picked into\nnotes a plugin hears of (`atomd.attachment.added`).",
      "properties": {
        "extensions": {
          "default": [],
          "description": "Lowercase extensions without `.` (`png`); none, every file.",
          "items": {
            "type": "string"
          },
          "type": "array"
        }
      },
      "type": "object"
    },
    "BarRow": {
      "anyOf": [
        {
          "items": {
            "$ref": "#/$defs/KeyRef"
          },
          "type": "array"
        },
        {
          "properties": {
            "center": {
              "items": {
                "$ref": "#/$defs/KeyRef"
              },
              "type": "array"
            },
            "leading": {
              "items": {
                "$ref": "#/$defs/KeyRef"
              },
              "type": "array"
            },
            "scroll": {
              "description": "The middle scrolls sideways (its keys from the start), else its\nkeys are centered.",
              "type": "boolean"
            },
            "trailing": {
              "items": {
                "$ref": "#/$defs/KeyRef"
              },
              "type": "array"
            }
          },
          "type": "object"
        }
      ],
      "description": "A row of the bar: its keys (a row that scrolls sideways), or keys at its\nstart, middle and end."
    },
    "BlockSpec": {
      "additionalProperties": false,
      "description": "A block (`contributes.blocks`).",
      "properties": {
        "component": {
          "default": null,
          "description": "The component of the plugin's components part that draws it\n(`docs/plugin-components.md` 8.1), by its exported name. Where the\ncomponent can't run, its `kind` draws it: `\"spec\"` the background's\ncode, `\"app\"` a panel; with no `kind` it has no other drawing\n(desktop only, [`Self::sandbox_drawn`]). With a component a block\nmay be placed in notes whatever its kind.",
          "type": [
            "string",
            "null"
          ]
        },
        "entry": {
          "default": null,
          "description": "A panel's bundle (`kind: \"app\"`): a `.js` file in the package.",
          "type": [
            "string",
            "null"
          ]
        },
        "id": {
          "description": "Its id: lowercase letters, digits and `-` (`journal`). A table view\nnames it `<plugin>/<id>`; a note's code block is written in it as\nthe fence's language.",
          "type": "string"
        },
        "inputs": {
          "additionalProperties": {
            "$ref": "#/$defs/InputSpec"
          },
          "description": "What it needs, by name, in the order the binding form shows them.",
          "type": "object"
        },
        "kind": {
          "default": null,
          "description": "How its table view is drawn: `spec` (or none), by the plugin's\nbackground code as data (`tableView(id, fn)`); or `app`, a panel:\nits own TSX app, [`Self::entry`], as a view of `kind: \"app\"` is.\nA block has one way of drawing: a panel is a table's view only.",
          "type": [
            "string",
            "null"
          ]
        },
        "source": {
          "default": null,
          "description": "The TSX source atomd builds for this panel.",
          "type": [
            "string",
            "null"
          ]
        },
        "surfaces": {
          "description": "Where it can be placed: `tableView`, `note`.",
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        }
      },
      "required": [
        "id",
        "title",
        "surfaces"
      ],
      "type": "object"
    },
    "CodeBlockSpec": {
      "description": "A fenced code block's language a plugin draws (`contributes.codeBlocks`).",
      "properties": {
        "language": {
          "type": "string"
        }
      },
      "required": [
        "language"
      ],
      "type": "object"
    },
    "CommandSpec": {
      "properties": {
        "harmless": {
          "default": false,
          "description": "It deletes, moves, overwrites and changes no settings (1.53): a UI\nspec read from a file runs it without asking. Otherwise asked for.",
          "type": "boolean"
        },
        "id": {
          "type": "string"
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        },
        "when": {
          "default": null,
          "description": "A condition over platform, mobile, menu, noteOpen, notePath, noteName, noteFolder, hasSelection, filePath, fileName, fileExtension, isFolder, fileCount, leafView, editorFocused, blockType, inList, listDepth, inCode, inTable, lineEmpty, atLineStart, atLineEnd, or context.<key>. See Command conditions in the plugin spec.",
          "examples": [
            "noteOpen",
            "hasSelection && !mobile",
            "context.ready"
          ],
          "maxLength": 500,
          "type": [
            "string",
            "null"
          ]
        }
      },
      "required": [
        "id",
        "title"
      ],
      "type": "object"
    },
    "ComponentsSpec": {
      "additionalProperties": false,
      "description": "A plugin's components part (`components`): its entry's source and the\nextension package built from it.",
      "properties": {
        "entry": {
          "description": "The extension package built from it (`components/components.nshpkg`).\nA development build writes the package's module beside it\n(`components/components.js`) and the names it exports\n(`components/components.json`).",
          "type": "string"
        },
        "source": {
          "description": "The entry's source (`components.tsx`): its default export is what\nthe SDK's `components()` makes.",
          "type": "string"
        }
      },
      "required": [
        "source",
        "entry"
      ],
      "type": "object"
    },
    "Contributes": {
      "properties": {
        "agentCommands": {
          "description": "The chat's `/` commands it answers (1.56.0).",
          "items": {
            "$ref": "#/$defs/AgentCommandSpec"
          },
          "type": "array"
        },
        "agentHooks": {
          "default": [],
          "description": "The moments of atomd's agent's work it hears of or changes (1.56.0;\npi's extension events: `tool_call`, `context`…).",
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "agentProviders": {
          "description": "Models it answers for, in the agent's model picker (1.56.0; pi's\n`registerProvider`).",
          "items": {
            "$ref": "#/$defs/AgentProviderSpec"
          },
          "type": "array"
        },
        "agentTools": {
          "description": "Tools atomd's agent may call, which it runs (1.56.0, `docs/agent.md`).",
          "items": {
            "$ref": "#/$defs/AgentToolSpec"
          },
          "type": "array"
        },
        "agents": {
          "description": "The agents it answers chats with (1.33.0, `docs/chat.md`).",
          "items": {
            "$ref": "#/$defs/AgentSpec"
          },
          "type": "array"
        },
        "api": {
          "description": "The methods other plugins may call (1.22.0); calling one starts it.",
          "items": {
            "$ref": "#/$defs/Exposed"
          },
          "type": "array"
        },
        "attachments": {
          "anyOf": [
            {
              "$ref": "#/$defs/AttachmentsSpec"
            },
            {
              "type": "null"
            }
          ],
          "description": "The files added to notes it hears of, by extension (1.67.0,\n`docs/plugins.md`, Attachments added)."
        },
        "blocks": {
          "description": "Its blocks (1.64.0, `docs/custom-blocks.md`): UI in a table's view\nor a note's code block, with the inputs atomd binds for it.",
          "items": {
            "$ref": "#/$defs/BlockSpec"
          },
          "type": "array"
        },
        "codeBlocks": {
          "description": "The fenced code blocks it draws, by language.",
          "items": {
            "$ref": "#/$defs/CodeBlockSpec"
          },
          "type": "array"
        },
        "commands": {
          "description": "Commands in quick open.",
          "items": {
            "$ref": "#/$defs/CommandSpec"
          },
          "type": "array"
        },
        "editorMarks": {
          "description": "Text it marks wherever it appears, by pattern (1.16.0, `docs/plugins.md`,\nMarks in the editor), drawn by atomd without the plugin running.",
          "items": {
            "$ref": "#/$defs/EditorMarkSpec"
          },
          "type": "array"
        },
        "editorPaste": {
          "anyOf": [
            {
              "$ref": "#/$defs/PasteSpec"
            },
            {
              "type": "null"
            }
          ],
          "description": "The pastes (and drops) into notes it takes, by what is pasted\n(1.24.0, `docs/plugins.md`, Pastes and saves)."
        },
        "embeds": {
          "anyOf": [
            {
              "$ref": "#/$defs/EmbedSpec"
            },
            {
              "type": "null"
            }
          ],
          "description": "File extensions it draws in notes (1.27.0)."
        },
        "events": {
          "description": "The topics other plugins may hear (1.22.0).",
          "items": {
            "$ref": "#/$defs/Exposed"
          },
          "type": "array"
        },
        "exporters": {
          "description": "The file types it exports notes as, each an \"Export as …\" beside\nExport to PDF (1.67, `docs/plugins.md`, Exporters).",
          "items": {
            "$ref": "#/$defs/ExporterSpec"
          },
          "type": "array"
        },
        "iconPacks": {
          "default": [],
          "description": "Its icon packs, which Settings → General offers (1.12.0).",
          "items": {
            "$ref": "#/$defs/IconPackSpec"
          },
          "type": "array"
        },
        "keybindings": {
          "description": "Default keys for its commands (1.46.0, `docs/keymap.md`).",
          "items": {
            "$ref": "#/$defs/KeybindingSpec"
          },
          "type": "array"
        },
        "linkPreview": {
          "anyOf": [
            {
              "$ref": "#/$defs/PasteSpec"
            },
            {
              "type": "null"
            }
          ],
          "description": "The links (by address) whose card it previews (1.24.0)."
        },
        "margins": {
          "description": "Columns beside the note's text holding cards anchored in it (1.40.0,\n`docs/plugins.md`, Margins): drawn by atomd from what the plugin\nsends (`atomd.editor.setMargin`), at most 2.",
          "items": {
            "$ref": "#/$defs/MarginSpec"
          },
          "type": "array"
        },
        "math": {
          "anyOf": [
            {
              "$ref": "#/$defs/MathSpec"
            },
            {
              "type": "null"
            }
          ],
          "description": "It draws the formulas (`$…$`, `$$…$$`) in notes as pictures\n(1.67.0, `docs/plugins.md`, Formulas)."
        },
        "mentions": {
          "description": "Sources of the chat's `@`: context the user adds to a message\n(1.58.0, `docs/chat.md` 10.6).",
          "items": {
            "$ref": "#/$defs/MentionSourceSpec"
          },
          "type": "array"
        },
        "menus": {
          "$ref": "#/$defs/Menus",
          "description": "Its commands in atomd's menus."
        },
        "openPolicy": {
          "anyOf": [
            {
              "$ref": "#/$defs/OpenPolicy"
            },
            {
              "type": "null"
            }
          ],
          "description": "Where a click opens a note, and how many tabs a group keeps\n(1.15.0, `docs/workspace.md`, `openPolicy`). It needs\n`atomd.workspace.apply`."
        },
        "ribbon": {
          "description": "Its buttons in the ribbon, the strip left of the sidebar (1.4.0).",
          "items": {
            "$ref": "#/$defs/RibbonSpec"
          },
          "type": "array"
        },
        "settings": {
          "description": "Its options, in Settings → Plugins.",
          "items": {
            "$ref": "#/$defs/SettingSpec"
          },
          "type": "array"
        },
        "settingsView": {
          "anyOf": [
            {
              "$ref": "#/$defs/SettingsViewSpec"
            },
            {
              "type": "null"
            }
          ],
          "description": "Its custom page under the options (1.27.0)."
        },
        "sidebar": {
          "anyOf": [
            {
              "$ref": "#/$defs/Sidebar"
            },
            {
              "type": "null"
            }
          ],
          "description": "A view in the right sidebar."
        },
        "skills": {
          "default": null,
          "description": "A folder of skills for atomd's agent (1.65.0, `docs/agent.md` §8):\neach folder in it holding a `SKILL.md` (the Agent Skills format) is\none, used while the plugin is on.",
          "type": [
            "string",
            "null"
          ]
        },
        "storages": {
          "description": "Sync storages it keeps (1.67.0, `docs/plugins.md`, Sync storages):\nSettings → Sync offers them beside atomd's own.",
          "items": {
            "$ref": "#/$defs/StorageSpec"
          },
          "type": "array"
        },
        "submenus": {
          "description": "Its submenus in them (1.18.0).",
          "items": {
            "$ref": "#/$defs/SubmenuSpec"
          },
          "type": "array"
        },
        "suggest": {
          "description": "Its suggestions as the user types after a trigger (1.6.0).",
          "items": {
            "$ref": "#/$defs/SuggestSpec"
          },
          "type": "array"
        },
        "themes": {
          "description": "Its themes, which Settings → General offers.",
          "items": {
            "$ref": "#/$defs/ThemeSpec"
          },
          "type": "array"
        },
        "tokens": {
          "default": null,
          "description": "A theme file declaring the plugin's own panel tokens.",
          "type": [
            "string",
            "null"
          ]
        },
        "toolbarItems": {
          "description": "Its toolbar items (docs/plugins.md, Toolbars).",
          "items": {
            "$ref": "#/$defs/ToolbarItemSpec"
          },
          "type": "array"
        },
        "toolbarLayouts": {
          "description": "Its toolbar layouts, which Settings → Toolbar offers.",
          "items": {
            "$ref": "#/$defs/ToolbarLayoutSpec"
          },
          "type": "array"
        },
        "uiComponents": {
          "description": "Its components for UI specs, used as `<plugin>/<Name>` (1.54.0,\n`docs/ui-specs.md`, Plugins adding to the catalog).",
          "items": {
            "$ref": "#/$defs/UiComponentSpec"
          },
          "type": "array"
        },
        "uri": {
          "anyOf": [
            {
              "$ref": "#/$defs/UriSpec"
            },
            {
              "type": "null"
            }
          ],
          "description": "External atomd:// links this plugin receives (1.25.0)."
        },
        "views": {
          "description": "Its views, which open in tabs (1.5.0, `docs/workspace.md`).",
          "items": {
            "$ref": "#/$defs/ViewSpec"
          },
          "type": "array"
        },
        "webClip": {
          "anyOf": [
            {
              "$ref": "#/$defs/WebClipSpec"
            },
            {
              "type": "null"
            }
          ],
          "description": "Its readers for web clips (1.45.0): sites that read their platform's\nlinks, and formats that settle every clip, in one script the share\nsheets run (docs/plugins.md, Web clips)."
        },
        "willSave": {
          "default": false,
          "description": "It hears `atomd.editor.willSave` before a note is saved with Save\n(1.24.0).",
          "type": "boolean"
        }
      },
      "type": "object"
    },
    "DropKind": {
      "description": "What is dragged: a file (a note, a canvas, an image…) or a folder, as\nObsidian's `dragManager` names them.",
      "enum": [
        "file",
        "folder"
      ],
      "type": "string"
    },
    "EditorMarkSpec": {
      "additionalProperties": false,
      "description": "`contributes.editorMarks`: a pattern and how what it matches looks\n(`docs/editor-marks.md`). A field this atomd doesn't know is refused:\na plugin that needs a newer one says so (`minAtomdVersion`) rather\nthan half working.",
      "properties": {
        "flags": {
          "default": "",
          "description": "`i`: case-insensitive.",
          "type": "string"
        },
        "icon": {
          "default": null,
          "description": "Drawn before the shown text, in place of the first hidden\ncharacter: one character today; a picture of the plugin's later\n(API 1.69).",
          "type": [
            "string",
            "null"
          ]
        },
        "id": {
          "type": "string"
        },
        "line": {
          "default": false,
          "description": "The whole line holding a match, not the match.",
          "type": "boolean"
        },
        "pattern": {
          "description": "A regular expression (Rust's `regex`: no look-around, no\nbackreferences, linear time).",
          "type": "string"
        },
        "press": {
          "default": false,
          "description": "A press on the mark sends `atomd.editor.markPress` (API 1.69).",
          "type": "boolean"
        },
        "show": {
          "default": null,
          "description": "A named group of `pattern`: while the caret is outside the match,\nonly its text shows, the rest hidden (API 1.69).",
          "type": [
            "string",
            "null"
          ]
        },
        "style": {
          "description": "The style, as `atomd.editor.decorate`'s."
        }
      },
      "required": [
        "id",
        "pattern",
        "style"
      ],
      "type": "object"
    },
    "EmbedSpec": {
      "properties": {
        "extensions": {
          "items": {
            "type": "string"
          },
          "type": "array"
        }
      },
      "required": [
        "extensions"
      ],
      "type": "object"
    },
    "ExporterSpec": {
      "additionalProperties": false,
      "description": "A file type a plugin exports notes as (`contributes.exporters`).",
      "properties": {
        "extension": {
          "description": "The exported file's extension, without the dot (`html`).",
          "type": "string"
        },
        "id": {
          "description": "Its id, unique in the plugin (`html`).",
          "type": "string"
        },
        "mime": {
          "default": null,
          "description": "The file's media type (`text/html`), for the save dialog.",
          "type": [
            "string",
            "null"
          ]
        },
        "title": {
          "$ref": "#/$defs/LocalizedText",
          "description": "Its name in \"Export as <title>…\" (`HTML`)."
        }
      },
      "required": [
        "id",
        "title",
        "extension"
      ],
      "type": "object"
    },
    "Exposed": {
      "description": "A method other plugins may call (`contributes.api`), or a topic they\nmay hear (`contributes.events`), and what that takes of them.",
      "oneOf": [
        {
          "required": [
            "method"
          ]
        },
        {
          "required": [
            "topic"
          ]
        }
      ],
      "properties": {
        "callers": {
          "default": null,
          "description": "Only these plugins may call (hear) it; any that declares it when\nabsent.",
          "items": {
            "type": "string"
          },
          "type": [
            "array",
            "null"
          ]
        },
        "description": {
          "default": "",
          "type": "string"
        },
        "harmless": {
          "default": false,
          "description": "With `ui`: it only reads (no note, file or setting changed, nothing\nsent), so a spec may run it unasked, from a `watch` or an element\nshown (`on.show`), to load what it shows (1.54.0).",
          "type": "boolean"
        },
        "listeners": {
          "default": null,
          "description": "Only these plugins may call (hear) it; any that declares it when\nabsent.",
          "items": {
            "type": "string"
          },
          "type": [
            "array",
            "null"
          ]
        },
        "method": {
          "description": "The method's name (`api`) or the topic (`events`).",
          "type": "string"
        },
        "requires": {
          "description": "The host API names its caller (or listener) must have been allowed:\nwhat it does for them, so that no plugin gets through another what\nit was not allowed. It must be said; `[]` for none.",
          "items": {
            "type": "string"
          },
          "type": [
            "array",
            "null"
          ]
        },
        "topic": {
          "description": "The method's name (`api`) or the topic (`events`).",
          "type": "string"
        },
        "ui": {
          "default": false,
          "description": "A UI spec may run it as an action, `<plugin>/<method>` (1.54.0,\n`docs/ui-specs.md`): from a user's gesture, as a command; atomd\ncalls it and the answer's `state` is set into the spec's.",
          "type": "boolean"
        }
      },
      "type": "object"
    },
    "IconPackSpec": {
      "description": "An icon pack a plugin gives (`contributes.iconPacks`): a folder of\n`<icon name>.svg` files, each replacing the atomd icon of that name.",
      "properties": {
        "id": {
          "type": "string"
        },
        "name": {
          "type": "string"
        },
        "path": {
          "description": "The folder, inside the plugin.",
          "type": "string"
        }
      },
      "required": [
        "id",
        "name",
        "path"
      ],
      "type": "object"
    },
    "InputKind": {
      "description": "What a block's input binds to.",
      "oneOf": [
        {
          "enum": [
            "text",
            "number",
            "boolean"
          ],
          "type": "string"
        },
        {
          "const": "table",
          "description": "A table of a `.table` file.",
          "type": "string"
        },
        {
          "const": "field",
          "description": "A field of the table its `of` input binds.",
          "type": "string"
        },
        {
          "const": "folder",
          "description": "A folder of the vault.",
          "type": "string"
        },
        {
          "const": "note",
          "description": "A note of the vault.",
          "type": "string"
        },
        {
          "const": "choice",
          "description": "One of its `options`.",
          "type": "string"
        }
      ]
    },
    "InputSpec": {
      "additionalProperties": false,
      "description": "An input a block declares.",
      "properties": {
        "access": {
          "default": null,
          "description": "A table's: `read` (the default) or `write`. Binding one that writes\nis allowing the block to change that table.",
          "type": [
            "string",
            "null"
          ]
        },
        "default": {
          "default": null,
          "description": "A value's when none is given."
        },
        "kinds": {
          "default": [],
          "description": "A field's: the field types it takes (none: any).",
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "of": {
          "default": null,
          "description": "A field's: the `table` input it is a field of.",
          "type": [
            "string",
            "null"
          ]
        },
        "optional": {
          "default": false,
          "description": "It may stay unbound: the block gets `null`.",
          "type": "boolean"
        },
        "options": {
          "default": [],
          "description": "A choice's options.",
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "title": {
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ],
          "description": "What the binding form calls it; its name when none. Its\ntranslations are names a field is matched by too."
        },
        "type": {
          "$ref": "#/$defs/InputKind"
        }
      },
      "required": [
        "type"
      ],
      "type": "object"
    },
    "KeyContext": {
      "description": "Where a plugin's key works ([`KeybindingSpec::context`]).",
      "enum": [
        "app",
        "editor"
      ],
      "type": "string"
    },
    "KeyRef": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "properties": {
            "id": {
              "type": "string"
            },
            "span": {
              "format": "uint8",
              "maximum": 255,
              "minimum": 0,
              "type": [
                "integer",
                "null"
              ]
            },
            "tint": {
              "anyOf": [
                {
                  "$ref": "#/$defs/Tint"
                },
                {
                  "type": "null"
                }
              ]
            },
            "variants": {
              "items": {
                "type": "string"
              },
              "type": "array"
            }
          },
          "required": [
            "id"
          ],
          "type": "object"
        }
      ],
      "description": "A key as written: an id, or an object."
    },
    "KeybindingSpec": {
      "description": "A key the plugin suggests for one of its commands (1.46.0,\n`docs/keymap.md`): a default the user may change, bound while the\nplugin runs.",
      "properties": {
        "command": {
          "description": "The id of one of its commands.",
          "type": "string"
        },
        "context": {
          "anyOf": [
            {
              "$ref": "#/$defs/KeyContext"
            },
            {
              "type": "null"
            }
          ],
          "description": "`app` (default): anywhere in the window, unless the focused control\nuses the key. `editor`: in the note editor, while the command's\n`when` holds; else the key goes on to the editor (Tab indents)."
        },
        "key": {
          "description": "The keystroke (`mod+shift+k`; `mod` is Command on Apple's\nplatforms, Control elsewhere).",
          "type": "string"
        }
      },
      "required": [
        "key",
        "command"
      ],
      "type": "object"
    },
    "Leaders": {
      "description": "When a margin's lines from cards to text show.",
      "enum": [
        "hover",
        "always"
      ],
      "type": "string"
    },
    "LocalizedText": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "additionalProperties": {
            "type": "string"
          },
          "minProperties": 1,
          "type": "object"
        }
      ],
      "description": "Text, a %key% from i18n/<locale>.json, or an object of locale-to-text translations (API 1.31)."
    },
    "MarginSide": {
      "description": "Which side of the note's text a margin is on.",
      "enum": [
        "left",
        "right"
      ],
      "type": "string"
    },
    "MarginSpec": {
      "description": "`contributes.margins`: a column of cards beside the note's text.",
      "properties": {
        "id": {
          "description": "`[a-z0-9-]+`, once per plugin.",
          "type": "string"
        },
        "leaders": {
          "$ref": "#/$defs/Leaders",
          "default": "hover",
          "description": "When the lines from its cards to their text show: `hover` (the\ndefault), for the card or text the pointer is on; `always`, every\ncard's, faint, the lit one in the accent."
        },
        "side": {
          "$ref": "#/$defs/MarginSide"
        },
        "title": {
          "$ref": "#/$defs/LocalizedText",
          "description": "What it shows (the note's menu turns it off and on by this name)."
        }
      },
      "required": [
        "id",
        "side",
        "title"
      ],
      "type": "object"
    },
    "MathSpec": {
      "additionalProperties": false,
      "description": "`contributes.math`: the plugin draws formulas (an object, for fields\nto come).",
      "properties": {
        "title": {
          "default": null,
          "description": "What it writes formulas in (`Typst`, `AsciiMath`), as Settings\nnames it.",
          "type": [
            "string",
            "null"
          ]
        }
      },
      "type": "object"
    },
    "MentionSourceSpec": {
      "description": "A source of the chat's `@` (`contributes.mentions`, API 1.58): what\nthe user may add to a message as context, whichever agent answers.\nThe plugin finds its items as the user types (`mention_search`) and\nsays what one is when the message goes (`mention_resolve`).",
      "properties": {
        "icon": {
          "default": null,
          "description": "An icon's name (as the sidebar's), for its items.",
          "type": [
            "string",
            "null"
          ]
        },
        "id": {
          "description": "`[a-z][a-z0-9-]*`, at most 32.",
          "type": "string"
        },
        "title": {
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ],
          "description": "Its name beside its items in the `@` menu; the plugin's name when\nleft out."
        }
      },
      "required": [
        "id"
      ],
      "type": "object"
    },
    "MenuEntry": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "properties": {
            "command": {
              "type": "string"
            },
            "group": {
              "default": null,
              "description": "Entries of another group come after a separator.",
              "type": [
                "string",
                "null"
              ]
            },
            "icon": {
              "default": null,
              "type": [
                "string",
                "null"
              ]
            },
            "title": {
              "anyOf": [
                {
                  "$ref": "#/$defs/LocalizedText"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "command"
          ],
          "type": "object"
        },
        {
          "properties": {
            "group": {
              "default": null,
              "type": [
                "string",
                "null"
              ]
            },
            "submenu": {
              "type": "string"
            },
            "title": {
              "anyOf": [
                {
                  "$ref": "#/$defs/LocalizedText"
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "submenu"
          ],
          "type": "object"
        }
      ],
      "description": "An entry of a menu: one of its commands (by id, or with an icon and a\ngroup), or one of its submenus."
    },
    "Menus": {
      "additionalProperties": false,
      "description": "A plugin's menus: by location (`editor`, `file`, `tab`) or by one of\nits submenus' ids, their entries.",
      "patternProperties": {
        "^[a-z0-9-]{1,40}$": {
          "items": {
            "$ref": "#/$defs/MenuEntry"
          },
          "type": "array"
        }
      },
      "properties": {
        "block": {
          "items": {
            "$ref": "#/$defs/MenuEntry"
          },
          "type": "array"
        },
        "canvas": {
          "items": {
            "$ref": "#/$defs/MenuEntry"
          },
          "type": "array"
        },
        "editor": {
          "items": {
            "$ref": "#/$defs/MenuEntry"
          },
          "type": "array"
        },
        "file": {
          "items": {
            "$ref": "#/$defs/MenuEntry"
          },
          "type": "array"
        },
        "files": {
          "items": {
            "$ref": "#/$defs/MenuEntry"
          },
          "type": "array"
        },
        "header": {
          "items": {
            "$ref": "#/$defs/MenuEntry"
          },
          "type": "array"
        },
        "new": {
          "items": {
            "$ref": "#/$defs/MenuEntry"
          },
          "type": "array"
        },
        "tab": {
          "items": {
            "$ref": "#/$defs/MenuEntry"
          },
          "type": "array"
        }
      },
      "type": "object"
    },
    "NavLayout": {
      "description": "The phone's navigation bar on home and the lists it leads to\n(`docs/plugins.md`, Phone navigation bar): a capsule of up to three\nplaces at the start, and up to two at the end, the last of them on a\nfilled disc. A key names one of atomd's actions ([`NAV_ACTIONS`],\n`atomd.home`) or a ribbon button (`<plugin>.<ribbon id>`). The user's\nis setting `toolbar`, key `nav`; a plugin gives presets as a toolbar\nlayout's `nav`.",
      "properties": {
        "leading": {
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "trailing": {
          "default": [],
          "items": {
            "type": "string"
          },
          "type": "array"
        }
      },
      "required": [
        "leading"
      ],
      "type": "object"
    },
    "OpenPolicy": {
      "description": "`contributes.openPolicy`: rules as data, applied by atomd in Rust, so a\nclick never waits on a plugin.",
      "properties": {
        "click": {
          "anyOf": [
            {
              "enum": [
                "here",
                "newTab",
                "newTabBackground",
                "split"
              ]
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "`here` (the default), `newTab`, `newTabBackground` or `split`.",
          "type": [
            "string",
            "null"
          ]
        },
        "closeOldest": {
          "default": false,
          "description": "Above `maxTabsPerGroup`, close the tab focused least recently\n(never a pinned one); else the limit is not kept.",
          "type": "boolean"
        },
        "maxTabsPerGroup": {
          "default": null,
          "description": "The most tabs a group of the center keeps when a note opens.",
          "format": "uint",
          "minimum": 0,
          "type": [
            "integer",
            "null"
          ]
        }
      },
      "type": "object"
    },
    "Panel": {
      "description": "A panel: a grid of keys in the keyboard's place.",
      "properties": {
        "columns": {
          "description": "Cells a row: 3 to 8, 6 when unset.",
          "format": "uint8",
          "maximum": 255,
          "minimum": 0,
          "type": [
            "integer",
            "null"
          ]
        },
        "icon": {
          "description": "Its key's icon in the bar (an icon's name, `square-plus`).",
          "type": [
            "string",
            "null"
          ]
        },
        "id": {
          "type": "string"
        },
        "keys": {
          "items": {
            "$ref": "#/$defs/KeyRef"
          },
          "type": "array"
        },
        "title": {
          "description": "Its key's name.",
          "type": [
            "string",
            "null"
          ]
        }
      },
      "required": [
        "id",
        "keys"
      ],
      "type": "object"
    },
    "PasteSpec": {
      "description": "`contributes.editorPaste`: which pastes a plugin takes; also\n`contributes.linkPreview`, the links it previews (`drop` unused).",
      "properties": {
        "drop": {
          "default": false,
          "description": "Text dropped into the note too.",
          "type": "boolean"
        },
        "flags": {
          "default": "",
          "description": "`i`: case-insensitive.",
          "type": "string"
        },
        "pattern": {
          "default": null,
          "description": "A regular expression the pasted text must match somewhere (Rust's\n`regex`); none, every paste.",
          "type": [
            "string",
            "null"
          ]
        }
      },
      "type": "object"
    },
    "PhoneLayout": {
      "description": "A layout of the phone's keyboard chrome.",
      "properties": {
        "bar": {
          "description": "The bar's rows, top first: one or two.",
          "items": {
            "$ref": "#/$defs/BarRow"
          },
          "type": "array"
        },
        "panels": {
          "description": "What the bar's `panel:<id>` keys open.",
          "items": {
            "$ref": "#/$defs/Panel"
          },
          "type": "array"
        }
      },
      "required": [
        "bar"
      ],
      "type": "object"
    },
    "RibbonSpec": {
      "description": "A button in the ribbon (`contributes.ribbon`): pressing it runs one of\nthe plugin's commands, or shows or hides one of its views (atomd does\nthat itself, without the plugin). atomd draws it from the manifest.",
      "properties": {
        "command": {
          "default": null,
          "description": "The command it runs…",
          "type": [
            "string",
            "null"
          ]
        },
        "icon": {
          "description": "An icon name atomd knows, or an `.svg` file in the package\n(`icons/graph.svg`).",
          "type": "string"
        },
        "id": {
          "type": "string"
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        },
        "view": {
          "default": null,
          "description": "…or the view it shows and hides: `sidebar`.",
          "type": [
            "string",
            "null"
          ]
        }
      },
      "required": [
        "id",
        "icon",
        "title"
      ],
      "type": "object"
    },
    "RunSpec": {
      "description": "An editor command and its arguments (Tiptap's catalog).",
      "properties": {
        "args": {
          "default": null
        },
        "command": {
          "type": "string"
        }
      },
      "required": [
        "command"
      ],
      "type": "object"
    },
    "SettingOption": {
      "properties": {
        "label": {
          "$ref": "#/$defs/LocalizedText"
        },
        "value": true
      },
      "required": [
        "value",
        "label"
      ],
      "type": "object"
    },
    "SettingSpec": {
      "description": "One of a plugin's options.",
      "properties": {
        "caps": {
          "default": [],
          "description": "A `model`'s: what the model must do ([`MODEL_CAPS`]); it offers the\nmodels of Settings → AI that do all of it. Its value is the model's\nreference (`<provider>/<model>`), `\"\"` for the default (API 1.45).",
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "default": {
          "default": null
        },
        "description": {
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ]
        },
        "key": {
          "type": "string"
        },
        "options": {
          "description": "A `select`'s choices.",
          "items": {
            "$ref": "#/$defs/SettingOption"
          },
          "type": "array"
        },
        "placeholder": {
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ]
        },
        "scope": {
          "default": null,
          "description": "`device` (the default: kept on this device) or `synced` (kept in the\nvault, the same on every device that syncs it). Never `synced` for a\n`secret`.",
          "type": [
            "string",
            "null"
          ]
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        },
        "type": {
          "description": "`string`, `number`, `boolean`, `select`, `secret` or `model`.",
          "enum": [
            "string",
            "number",
            "boolean",
            "select",
            "secret",
            "model"
          ],
          "type": "string"
        }
      },
      "required": [
        "key",
        "type",
        "title"
      ],
      "type": "object"
    },
    "SettingsViewSpec": {
      "allOf": [
        {
          "else": {
            "properties": {
              "entry": {
                "type": "null"
              }
            }
          },
          "if": {
            "properties": {
              "kind": {
                "const": "app"
              }
            },
            "required": [
              "kind"
            ]
          },
          "then": {
            "properties": {
              "entry": {
                "pattern": "[.]js$",
                "type": "string"
              }
            },
            "required": [
              "entry"
            ]
          }
        }
      ],
      "properties": {
        "entry": {
          "default": null,
          "type": [
            "string",
            "null"
          ]
        },
        "kind": {
          "enum": [
            "spec",
            "app"
          ],
          "type": "string"
        }
      },
      "required": [
        "kind"
      ],
      "type": "object"
    },
    "Sidebar": {
      "allOf": [
        {
          "else": {
            "properties": {
              "entry": {
                "type": "null"
              }
            }
          },
          "if": {
            "properties": {
              "kind": {
                "const": "app"
              }
            },
            "required": [
              "kind"
            ]
          },
          "then": {
            "properties": {
              "entry": {
                "pattern": "[.]js$",
                "type": "string"
              }
            },
            "required": [
              "entry"
            ]
          }
        }
      ],
      "properties": {
        "entry": {
          "default": null,
          "description": "A panel's bundle (`kind: \"app\"`).",
          "type": [
            "string",
            "null"
          ]
        },
        "icon": {
          "default": "",
          "description": "An icon name atomd knows (`sparkles`, `puzzle`…).",
          "type": "string"
        },
        "kind": {
          "anyOf": [
            {
              "enum": [
                "spec",
                "app"
              ]
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "As a view's: `spec` (the default) or `app`, a panel.",
          "type": [
            "string",
            "null"
          ]
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        }
      },
      "required": [
        "title"
      ],
      "type": "object"
    },
    "StorageSpec": {
      "additionalProperties": false,
      "description": "A sync storage a plugin keeps (`contributes.storages`): the vault's\nkey → bytes store, each request answered by the plugin.",
      "properties": {
        "description": {
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ],
          "description": "A line under it there."
        },
        "id": {
          "description": "Lowercase letters, digits and `-`.",
          "type": "string"
        },
        "title": {
          "$ref": "#/$defs/LocalizedText",
          "description": "Its name in Settings → Sync (\"OneDrive\")."
        }
      },
      "required": [
        "id",
        "title"
      ],
      "type": "object"
    },
    "SubmenuSpec": {
      "description": "A submenu a plugin's menus may hold: a row opening its own entries\n(`menus.<id>`) and the items it sets with `atomd.ui.setMenu`.",
      "properties": {
        "icon": {
          "default": null,
          "type": [
            "string",
            "null"
          ]
        },
        "id": {
          "type": "string"
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        }
      },
      "required": [
        "id",
        "title"
      ],
      "type": "object"
    },
    "SuggestSpec": {
      "description": "A list the editor shows as the user types after `trigger`\n(`contributes.suggest`), filled by the plugin (`atomd.suggest.items`).",
      "properties": {
        "id": {
          "type": "string"
        },
        "spaces": {
          "default": false,
          "description": "The query may hold spaces.",
          "type": "boolean"
        },
        "startOfLine": {
          "default": false,
          "description": "The trigger must start the line.",
          "type": "boolean"
        },
        "trigger": {
          "description": "1 to 3 characters, no letters, digits or spaces (```, `::`).",
          "type": "string"
        }
      },
      "required": [
        "id",
        "trigger"
      ],
      "type": "object"
    },
    "ThemeSpec": {
      "description": "A theme a plugin gives (`contributes.themes`): a theme file, shadcn's\n`cssVars` over atomd's (`themes/default.json`) and the note's element\n`styles`, at `path` in the plugin; a `.css` path is the same written\nas CSS (API 1.47).",
      "properties": {
        "id": {
          "type": "string"
        },
        "name": {
          "type": "string"
        },
        "path": {
          "type": "string"
        }
      },
      "required": [
        "id",
        "name",
        "path"
      ],
      "type": "object"
    },
    "Tint": {
      "description": "A key's color in a panel.",
      "enum": [
        "key",
        "fn"
      ],
      "type": "string"
    },
    "ToolbarItemSpec": {
      "description": "A toolbar item a plugin gives (`contributes.toolbarItems`).",
      "properties": {
        "active": {
          "default": null,
          "description": "When it shows on (a condition).",
          "type": [
            "string",
            "null"
          ]
        },
        "command": {
          "default": null,
          "description": "One of its commands, sent `atomd.command` when pressed.",
          "type": [
            "string",
            "null"
          ]
        },
        "icon": {
          "default": "",
          "description": "An icon name atomd knows.",
          "type": "string"
        },
        "id": {
          "description": "Lowercase letters, digits and `-`; `<plugin id>.<id>` in layouts.",
          "type": "string"
        },
        "items": {
          "default": [],
          "description": "A menu's items: its own item ids, `atomd.*`, `<plugin>.<item>`, `|`.",
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "run": {
          "anyOf": [
            {
              "$ref": "#/$defs/RunSpec"
            },
            {
              "type": "null"
            }
          ],
          "description": "Or an editor command atomd runs itself (`toggleMark`…)."
        },
        "surfaces": {
          "default": null,
          "description": "The surfaces it goes to by itself (default `[\"selection\"]`).",
          "items": {
            "type": "string"
          },
          "type": [
            "array",
            "null"
          ]
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        },
        "type": {
          "default": "button",
          "description": "`button` (the default), `toggle` (a button that shows on), `menu`\n(its `items` in a dropdown) or `popover` (a view of the plugin's).",
          "enum": [
            "button",
            "toggle",
            "menu",
            "popover"
          ],
          "type": "string"
        },
        "when": {
          "default": null,
          "description": "When it shows (a condition, `toolbar.rs`).",
          "type": [
            "string",
            "null"
          ]
        },
        "width": {
          "default": null,
          "description": "A popover's width (160 to 480, default 300).",
          "format": "float",
          "type": [
            "number",
            "null"
          ]
        }
      },
      "required": [
        "id",
        "title"
      ],
      "type": "object"
    },
    "ToolbarLayoutSpec": {
      "description": "A toolbar layout a plugin gives (`contributes.toolbarLayouts`): item\nids for each surface it sets.",
      "properties": {
        "id": {
          "type": "string"
        },
        "layouts": {
          "additionalProperties": {
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "default": {},
          "type": "object"
        },
        "name": {
          "$ref": "#/$defs/LocalizedText"
        },
        "nav": {
          "anyOf": [
            {
              "$ref": "#/$defs/NavLayout"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "The phone's navigation bar (`crate::phone_layout::NavLayout`)."
        },
        "phone": {
          "anyOf": [
            {
              "$ref": "#/$defs/PhoneLayout"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "The phone's keyboard bar and panels (`crate::phone_layout`)."
        }
      },
      "required": [
        "id",
        "name"
      ],
      "type": "object"
    },
    "UiComponentSpec": {
      "additionalProperties": false,
      "description": "A component a plugin adds to UI specs: a spec of the catalog's types\nwith props (`{\"$prop\": name}`, `{\"$bindProp\": name}` in it), events\n(its `fire` action) and slots (its `Slot` elements).",
      "properties": {
        "description": {
          "default": "",
          "type": "string"
        },
        "events": {
          "default": [],
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "name": {
          "description": "Its name, capitalized (`Rating`): used as `<plugin>/Rating`.",
          "type": "string"
        },
        "props": {
          "additionalProperties": {
            "$ref": "#/$defs/UiPropSpec"
          },
          "type": "object"
        },
        "slots": {
          "default": [],
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "spec": {
          "additionalProperties": true,
          "description": "Its spec: `{root, elements}`.",
          "type": "object"
        }
      },
      "required": [
        "name",
        "spec"
      ],
      "type": "object"
    },
    "UiPropSpec": {
      "additionalProperties": false,
      "description": "A prop of a plugin's component.",
      "properties": {
        "bindable": {
          "default": false,
          "description": "It may be `{\"$bindState\": path}`, which its controls write.",
          "type": "boolean"
        },
        "description": {
          "default": "",
          "type": "string"
        },
        "required": {
          "default": false,
          "type": "boolean"
        },
        "type": {
          "default": null,
          "description": "`text`, `number`, `bool`, `list` or `any` (the default).",
          "type": [
            "string",
            "null"
          ]
        },
        "values": {
          "default": [],
          "description": "The words it takes, when one of a few.",
          "items": {
            "type": "string"
          },
          "type": "array"
        }
      },
      "type": "object"
    },
    "UriSpec": {
      "additionalProperties": false,
      "description": "`contributes.uri`: the actions addressed to this plugin by external links.",
      "properties": {
        "actions": {
          "items": {
            "type": "string"
          },
          "type": "array"
        }
      },
      "required": [
        "actions"
      ],
      "type": "object"
    },
    "ViewSpec": {
      "allOf": [
        {
          "else": {
            "properties": {
              "entry": {
                "type": "null"
              }
            }
          },
          "if": {
            "properties": {
              "kind": {
                "const": "app"
              }
            },
            "required": [
              "kind"
            ]
          },
          "then": {
            "properties": {
              "entry": {
                "pattern": "[.]js$",
                "type": "string"
              }
            },
            "required": [
              "entry"
            ]
          }
        }
      ],
      "description": "A view a plugin draws in a tab (`contributes.views`): views as data,\nin the sidebar's vocabulary. Its tabs are `plugin:<plugin>/<id>`.",
      "properties": {
        "drops": {
          "default": [],
          "description": "What may be dropped on it from atomd (1.41.0, `docs/plugins.md`,\nDrops): `file`, `folder`. atomd shows where it lands while one is\ndragged over it and sends the drop as `atomd.view.event` `drop`.",
          "items": {
            "$ref": "#/$defs/DropKind"
          },
          "type": "array"
        },
        "entry": {
          "default": null,
          "description": "A panel's bundle in the package, as `nsh build` wrote it\n(`panels/board.js`).",
          "type": [
            "string",
            "null"
          ]
        },
        "extensions": {
          "default": [],
          "description": "Files with these extensions (lowercase, without `.`) open in this\nview, a tab each, its state `{path}` (1.19.0).",
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "for": {
          "default": [],
          "description": "A panel's documents (1.71.0): it is in its dock only while the\ndocument focused last is of one of these view types (`note`,\n`table`, `canvas`, `code`, `ui`, `plugin:<id>/<view>`); none: beside\nany document, and none.",
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "icon": {
          "default": "",
          "description": "An icon name atomd knows.",
          "type": "string"
        },
        "id": {
          "type": "string"
        },
        "kind": {
          "anyOf": [
            {
              "enum": [
                "spec",
                "app"
              ]
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "How it is drawn: `spec` (the default), from what the plugin renders\nas data; or `app`, a panel: its own TSX app, [`Self::entry`].",
          "type": [
            "string",
            "null"
          ]
        },
        "lifecycle": {
          "anyOf": [
            {
              "enum": [
                "tab",
                "panel"
              ]
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "How long its tab lives (1.14.0): `tab` (the default), opened and\nclosed as any; or `panel`, a fixed panel in its dock, there while\nthe plugin is on, which the user hides but can't close (a\n`singleton` placed `left`, `right` or `bottom`).",
          "type": [
            "string",
            "null"
          ]
        },
        "placement": {
          "anyOf": [
            {
              "enum": [
                "tab",
                "left",
                "right",
                "bottom"
              ]
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "Where it opens by default ([`ViewPlacement`]: `tab`, `left`, `right`,\n`bottom`); `tab` when none.",
          "type": [
            "string",
            "null"
          ]
        },
        "role": {
          "anyOf": [
            {
              "enum": [
                "document",
                "companion",
                "home",
                "modal"
              ]
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "description": "What focusing its tab means (1.32.0): `document`, it becomes the\nworkspace's current document (`atomd.workspace.context`); or\n`companion`, it reads the context and leaves it as it was (chats,\npanels about the open note). By default `document` for a view with\n`extensions`, else `companion`. Or `home` (1.34.0): the vault's\nhome page, a pinned tab the ribbon's top button opens; one tab\n(a singleton), in the main area, opening no files.",
          "type": [
            "string",
            "null"
          ]
        },
        "singleton": {
          "default": false,
          "description": "At most one tab: opening it again focuses that tab.",
          "type": "boolean"
        },
        "source": {
          "default": null,
          "description": "The TSX source atomd builds for this panel.",
          "type": [
            "string",
            "null"
          ]
        },
        "title": {
          "$ref": "#/$defs/LocalizedText",
          "description": "The tab's title until the plugin names it (`atomd.view.setTitle`)."
        }
      },
      "required": [
        "id",
        "title"
      ],
      "type": "object"
    },
    "WebClipSiteSpec": {
      "description": "A site a plugin reads (`contributes.webClip.sites`).",
      "properties": {
        "hosts": {
          "description": "The hosts it reads: each, and any host under it (`xiaohongshu.com`\nreads `www.xiaohongshu.com`).",
          "items": {
            "type": "string"
          },
          "type": "array"
        },
        "id": {
          "type": "string"
        },
        "name": {
          "$ref": "#/$defs/LocalizedText"
        }
      },
      "required": [
        "id",
        "name",
        "hosts"
      ],
      "type": "object"
    },
    "WebClipSpec": {
      "description": "A plugin's readers for web clips (`contributes.webClip`): its script,\nwhich the share sheets' web view runs (it registers sites and formats\nwith `atomdSites`), the sites in it and the hosts each reads, and whether\nit registers a format.",
      "properties": {
        "format": {
          "default": false,
          "description": "It registers a format, run on every clip.",
          "type": "boolean"
        },
        "script": {
          "description": "The script, inside the plugin.",
          "type": "string"
        },
        "sites": {
          "items": {
            "$ref": "#/$defs/WebClipSiteSpec"
          },
          "type": "array"
        }
      },
      "required": [
        "script"
      ],
      "type": "object"
    }
  },
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "properties": {
    "$schema": {
      "description": "The schema URL for your editor.",
      "type": "string"
    },
    "activation": {
      "default": [],
      "description": "When its engine starts (`docs/plugins.md`, Activation): what it\nlists here added to what its contributions imply. Only\n`onStartup` starts it with atomd; otherwise it starts the first\ntime it is used.",
      "items": {
        "anyOf": [
          {
            "enum": [
              "onStartup",
              "onUri",
              "onCall",
              "onAttachment"
            ]
          },
          {
            "pattern": "^(?:onCommand|onView|onLanguage|onEmbed|onSuggest|onBlock|onExport|onEditorMark):[^\\s]{1,128}$",
            "type": "string"
          }
        ]
      },
      "maxItems": 64,
      "type": "array"
    },
    "api": {
      "const": 1,
      "default": 1,
      "format": "uint32",
      "minimum": 0,
      "type": "integer"
    },
    "author": {
      "default": "",
      "type": "string"
    },
    "authorUrl": {
      "default": null,
      "description": "Shown in Settings only.",
      "type": [
        "string",
        "null"
      ]
    },
    "components": {
      "anyOf": [
        {
          "$ref": "#/$defs/ComponentsSpec"
        },
        {
          "type": "null"
        }
      ],
      "description": "Its components part (`docs/plugin-components.md` 3): code that runs\nin atomd's own engine, an NSH extension package, whose components\natomd places where a declaration names one (`component`)."
    },
    "contributes": {
      "$ref": "#/$defs/Contributes"
    },
    "description": {
      "$ref": "#/$defs/LocalizedText"
    },
    "fundingUrl": {
      "default": null,
      "type": [
        "string",
        "null"
      ]
    },
    "grants": {
      "default": null,
      "description": "What the plugin may use that atomd can't find in its code: a host\ncall whose name is computed, another plugin's method\n(`atomd.plugins.call:<plugin>:<method>`), files, the network or\nprocesses. The same shape as NSH's `capabilities`. `atomd plugin\ncheck --fix` and the build write `nsh.json`'s capabilities from the\ncode and these."
    },
    "icon": {
      "default": null,
      "description": "Its logo: an image in its folder (its package), square, shown in\nSettings and the community plugins (`docs/plugins.md`, Icon).",
      "type": [
        "string",
        "null"
      ]
    },
    "id": {
      "description": "The plugin id and its installed folder name.",
      "pattern": "^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$",
      "type": "string"
    },
    "minApi": {
      "description": "Minimum plugin API level as 1.N. The form 1.N.0 is also accepted. The atomd app version is set independently with minAtomdVersion.",
      "examples": [
        "1.26"
      ],
      "pattern": "^1[.][0-9]+([.]0)?$",
      "type": "string"
    },
    "minAtomdVersion": {
      "default": null,
      "description": "Minimum atomd app version, independent of the plugin API level.",
      "type": [
        "string",
        "null"
      ]
    },
    "name": {
      "$ref": "#/$defs/LocalizedText",
      "description": "The name shown to the user."
    },
    "platforms": {
      "default": null,
      "description": "Where it runs (`macos`, `windows`, `linux`, `ios`, `android`, or the\ngroups `desktop` and `mobile`); everywhere when absent.",
      "items": {
        "enum": [
          "macos",
          "windows",
          "linux",
          "ios",
          "android",
          "desktop",
          "mobile"
        ]
      },
      "minItems": 1,
      "type": [
        "array",
        "null"
      ]
    },
    "plugins": false,
    "repo": {
      "default": null,
      "description": "GitHub `owner/name`.",
      "type": [
        "string",
        "null"
      ]
    },
    "version": {
      "description": "The release version shared with nsh.json.",
      "type": "string"
    }
  },
  "required": [
    "id",
    "name",
    "version"
  ],
  "title": "Manifest",
  "type": "object"
}
```
