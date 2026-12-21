# Manifest schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Manifest",
  "type": "object",
  "properties": {
    "id": {
      "description": "The plugin id and its installed folder name.",
      "type": "string",
      "pattern": "^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$"
    },
    "name": {
      "description": "The name shown to the user.",
      "$ref": "#/$defs/LocalizedText"
    },
    "version": {
      "description": "The release version shared with nsh.json.",
      "type": "string"
    },
    "description": {
      "$ref": "#/$defs/LocalizedText"
    },
    "author": {
      "type": "string",
      "default": ""
    },
    "api": {
      "type": "integer",
      "format": "uint32",
      "minimum": 0,
      "default": 2,
      "const": 2
    },
    "contributes": {
      "$ref": "#/$defs/Contributes"
    },
    "minAtomdVersion": {
      "description": "Minimum atomd app version, independent of the plugin API level.",
      "type": [
        "string",
        "null"
      ],
      "default": null
    },
    "minApi": {
      "type": "string",
      "description": "Minimum plugin API level as 1.N. The form 1.N.0 is also accepted. The atomd app version is set independently with minAtomdVersion.",
      "pattern": "^1[.][0-9]+([.]0)?$",
      "examples": [
        "1.26"
      ]
    },
    "icon": {
      "description": "Its logo: an image in its folder (its package), square, shown in\nSettings and the community plugins (`docs/plugins.md`, Icon).",
      "type": [
        "string",
        "null"
      ],
      "default": null
    },
    "authorUrl": {
      "description": "Shown in Settings only.",
      "type": [
        "string",
        "null"
      ],
      "default": null
    },
    "fundingUrl": {
      "type": [
        "string",
        "null"
      ],
      "default": null
    },
    "repo": {
      "description": "GitHub `owner/name`.",
      "type": [
        "string",
        "null"
      ],
      "default": null
    },
    "platforms": {
      "description": "Where it runs (`macos`, `windows`, `linux`, `ios`, `android`, or the\ngroups `desktop` and `mobile`); everywhere when absent.",
      "type": [
        "array",
        "null"
      ],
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
      "default": null,
      "minItems": 1
    },
    "activation": {
      "description": "When its engine starts (`docs/plugins.md`, Activation): what it\nlists here added to what its contributions imply. Only\n`onStartup` starts it with atomd; otherwise it starts the first\ntime it is used.",
      "type": "array",
      "items": {
        "anyOf": [
          {
            "enum": [
              "onStartup",
              "onUri",
              "onCall",
              "onAttachment",
              "onTaskChanged"
            ]
          },
          {
            "pattern": "^(?:onCommand|onView|onLanguage|onEmbed|onSuggest|onBlock|onExport|onEditorMark):[^\\s]{1,128}$",
            "type": "string"
          }
        ]
      },
      "default": [],
      "maxItems": 64
    },
    "grants": {
      "description": "What the plugin may use that atomd can't find in its code: a host\ncall whose name is computed, another plugin's method\n(`atomd.plugins.call:<plugin>:<method>`), files, the network or\nprocesses. The same shape as NSH's `capabilities`. `atomd plugin\ncheck --fix` and the build write `nsh.json`'s capabilities from the\ncode and these.",
      "default": null
    },
    "components": {
      "description": "Its components part (`docs/plugin-components.md` 3): code that runs\nin atomd's own engine, an NSH extension package, whose components\natomd places where a declaration names one (`component`).",
      "anyOf": [
        {
          "$ref": "#/$defs/ComponentsSpec"
        },
        {
          "type": "null"
        }
      ]
    },
    "plugins": false,
    "$schema": {
      "type": "string",
      "description": "The schema URL for your editor."
    }
  },
  "required": [
    "id",
    "name",
    "version"
  ],
  "$defs": {
    "LocalizedText": {
      "description": "Text, a %key% from i18n/<locale>.json, or an object of locale-to-text translations.",
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "object",
          "additionalProperties": {
            "type": "string"
          },
          "minProperties": 1
        }
      ]
    },
    "Contributes": {
      "type": "object",
      "properties": {
        "commands": {
          "description": "Commands in quick open.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/CommandSpec"
          }
        },
        "keybindings": {
          "description": "Default keys for its commands (1.46.0, `docs/keymap.md`).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/KeybindingSpec"
          }
        },
        "settings": {
          "description": "Its options, in Settings → Plugins.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/SettingSpec"
          }
        },
        "settingsView": {
          "description": "Its custom page under the options (1.27.0).",
          "anyOf": [
            {
              "$ref": "#/$defs/SettingsViewSpec"
            },
            {
              "type": "null"
            }
          ]
        },
        "menus": {
          "description": "Its commands in atomd's menus.",
          "$ref": "#/$defs/Menus"
        },
        "submenus": {
          "description": "Its submenus in them (1.18.0).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/SubmenuSpec"
          }
        },
        "codeBlocks": {
          "description": "The fenced code blocks it draws, by language.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/CodeBlockSpec"
          }
        },
        "math": {
          "description": "It draws the formulas (`$…$`, `$$…$$`) in notes as pictures\n(1.67.0, `docs/plugins.md`, Formulas).",
          "anyOf": [
            {
              "$ref": "#/$defs/MathSpec"
            },
            {
              "type": "null"
            }
          ]
        },
        "blocks": {
          "description": "Its blocks (1.64.0, `docs/custom-blocks.md`): UI in a table's view\nor a note's code block, with the inputs atomd binds for it.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/BlockSpec"
          }
        },
        "embeds": {
          "description": "File extensions it draws in notes (1.27.0).",
          "anyOf": [
            {
              "$ref": "#/$defs/EmbedSpec"
            },
            {
              "type": "null"
            }
          ]
        },
        "themes": {
          "description": "Its themes, which Settings → General offers.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/ThemeSpec"
          }
        },
        "skills": {
          "description": "A folder of skills for atomd's agent (1.65.0, `docs/agent.md` §8):\neach folder in it holding a `SKILL.md` (the Agent Skills format) is\none, used while the plugin is on.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "tokens": {
          "description": "A theme file declaring the plugin's own panel tokens.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "iconPacks": {
          "description": "Its icon packs, which Settings → General offers (1.12.0).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/IconPackSpec"
          },
          "default": []
        },
        "webClip": {
          "description": "Its readers for web clips (1.45.0): sites that read their platform's\nlinks, and formats that settle every clip, in one script the share\nsheets run (docs/plugins.md, Web clips).",
          "anyOf": [
            {
              "$ref": "#/$defs/WebClipSpec"
            },
            {
              "type": "null"
            }
          ]
        },
        "toolbarItems": {
          "description": "Its toolbar items (docs/plugins.md, Toolbars).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/ToolbarItemSpec"
          }
        },
        "toolbarLayouts": {
          "description": "Its toolbar layouts, which Settings → Toolbar offers.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/ToolbarLayoutSpec"
          }
        },
        "ribbon": {
          "description": "Its buttons in the ribbon, the strip left of the sidebar (1.4.0).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/RibbonSpec"
          }
        },
        "views": {
          "description": "Its views, which open in tabs (1.5.0, `docs/workspace.md`).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/ViewSpec"
          }
        },
        "agents": {
          "description": "The agents it answers chats with (1.33.0, `docs/chat.md`).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/AgentSpec"
          }
        },
        "agentTools": {
          "description": "Tools atomd's agent may call, which it runs (1.56.0, `docs/agent.md`).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/AgentToolSpec"
          }
        },
        "agentHooks": {
          "description": "The moments of atomd's agent's work it hears of or changes (1.56.0;\npi's extension events: `tool_call`, `context`…).",
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
        },
        "agentCommands": {
          "description": "The chat's `/` commands it answers (1.56.0).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/AgentCommandSpec"
          }
        },
        "agentProviders": {
          "description": "Models it answers for, in the agent's model picker (1.56.0; pi's\n`registerProvider`).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/AgentProviderSpec"
          }
        },
        "mentions": {
          "description": "Sources of the chat's `@`: context the user adds to a message\n(1.58.0, `docs/chat.md` 10.6).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/MentionSourceSpec"
          }
        },
        "suggest": {
          "description": "Its suggestions as the user types after a trigger (1.6.0).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/SuggestSpec"
          }
        },
        "openPolicy": {
          "description": "Where a click opens a note, and how many tabs a group keeps\n(1.15.0, `docs/workspace.md`, `openPolicy`). It needs\n`atomd.workspace.apply`.",
          "anyOf": [
            {
              "$ref": "#/$defs/OpenPolicy"
            },
            {
              "type": "null"
            }
          ]
        },
        "editorMarks": {
          "description": "Text it marks wherever it appears, by pattern (1.16.0, `docs/plugins.md`,\nMarks in the editor), drawn by atomd without the plugin running.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/EditorMarkSpec"
          }
        },
        "margins": {
          "description": "Columns beside the note's text holding cards anchored in it (1.40.0,\n`docs/plugins.md`, Margins): drawn by atomd from what the plugin\nsends (`atomd.editor.setMargin`), at most 2.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/MarginSpec"
          }
        },
        "api": {
          "description": "The methods other plugins may call (1.22.0); calling one starts it.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/Exposed"
          }
        },
        "events": {
          "description": "The topics other plugins may hear (1.22.0).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/Exposed"
          }
        },
        "uri": {
          "description": "External atomd:// links this plugin receives (1.25.0).",
          "anyOf": [
            {
              "$ref": "#/$defs/UriSpec"
            },
            {
              "type": "null"
            }
          ]
        },
        "editorPaste": {
          "description": "The pastes (and drops) into notes it takes, by what is pasted\n(1.24.0, `docs/plugins.md`, Pastes and saves).",
          "anyOf": [
            {
              "$ref": "#/$defs/PasteSpec"
            },
            {
              "type": "null"
            }
          ]
        },
        "willSave": {
          "description": "It hears `atomd.editor.willSave` before a note is saved with Save\n(1.24.0).",
          "type": "boolean",
          "default": false
        },
        "linkPreview": {
          "description": "The links (by address) whose card it previews (1.24.0).",
          "anyOf": [
            {
              "$ref": "#/$defs/PasteSpec"
            },
            {
              "type": "null"
            }
          ]
        },
        "uiComponents": {
          "description": "Its components for UI specs, used as `<plugin>/<Name>` (1.54.0,\n`docs/ui-specs.md`, Plugins adding to the catalog).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/UiComponentSpec"
          }
        },
        "exporters": {
          "description": "The file types it exports notes as, each an \"Export as …\" beside\nExport to PDF (1.67, `docs/plugins.md`, Exporters).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/ExporterSpec"
          }
        },
        "attachments": {
          "description": "The files added to notes it hears of, by extension (1.67.0,\n`docs/plugins.md`, Attachments added).",
          "anyOf": [
            {
              "$ref": "#/$defs/AttachmentsSpec"
            },
            {
              "type": "null"
            }
          ]
        },
        "taskChanged": {
          "description": "It hears tasks whose status the user or a plugin changed\n(`atomd.vault.taskChanged`, 1.78.0, `docs/plugins.md`, Task changes).",
          "type": "boolean",
          "default": false
        },
        "storages": {
          "description": "Sync storages it keeps (1.67.0, `docs/plugins.md`, Sync storages):\nSettings → Sync offers them beside atomd's own.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/StorageSpec"
          }
        },
        "markFormats": {
          "description": "What copying a PDF's words or mark may write, each a template\n(1.77.0, `docs/plugins.md`, Mark formats).",
          "type": "array",
          "items": {
            "$ref": "#/$defs/MarkFormatSpec"
          }
        }
      }
    },
    "CommandSpec": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        },
        "when": {
          "description": "A condition over platform, mobile, menu, documentOpen, documentPath, documentName, documentFolder, documentExtension, hasSelection, filePath, fileName, fileExtension, isFolder, fileCount, leafView, editorFocused, blockType, inList, listDepth, inCode, inTable, lineEmpty, atLineStart, atLineEnd, or context.<key>. See Command conditions in the plugin spec.",
          "type": [
            "string",
            "null"
          ],
          "default": null,
          "maxLength": 500,
          "examples": [
            "documentOpen",
            "hasSelection && !mobile",
            "context.ready"
          ]
        },
        "harmless": {
          "description": "It deletes, moves, overwrites and changes no settings (1.53): a UI\nspec read from a file runs it without asking. Otherwise asked for.",
          "type": "boolean",
          "default": false
        }
      },
      "required": [
        "id",
        "title"
      ]
    },
    "KeybindingSpec": {
      "description": "A key the plugin suggests for one of its commands (1.46.0,\n`docs/keymap.md`): a default the user may change, bound while the\nplugin runs.",
      "type": "object",
      "properties": {
        "key": {
          "description": "The keystroke (`mod+shift+k`; `mod` is Command on Apple's\nplatforms, Control elsewhere).",
          "type": "string"
        },
        "command": {
          "description": "The id of one of its commands.",
          "type": "string"
        },
        "context": {
          "description": "`app` (default): anywhere in the window, unless the focused control\nuses the key. `editor`: in the note editor, while the command's\n`when` holds; else the key goes on to the editor (Tab indents).",
          "anyOf": [
            {
              "$ref": "#/$defs/KeyContext"
            },
            {
              "type": "null"
            }
          ]
        }
      },
      "required": [
        "key",
        "command"
      ]
    },
    "KeyContext": {
      "description": "Where a plugin's key works ([`KeybindingSpec::context`]).",
      "type": "string",
      "enum": [
        "app",
        "editor"
      ]
    },
    "SettingSpec": {
      "description": "One of a plugin's options.",
      "type": "object",
      "properties": {
        "key": {
          "type": "string"
        },
        "type": {
          "description": "`string`, `number`, `boolean`, `select`, `secret` or `model`.",
          "type": "string",
          "enum": [
            "string",
            "number",
            "boolean",
            "select",
            "secret",
            "model"
          ]
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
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
        "default": {
          "default": null
        },
        "options": {
          "description": "A `select`'s choices.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/SettingOption"
          }
        },
        "caps": {
          "description": "A `model`'s: what the model must do ([`MODEL_CAPS`]); it offers the\nmodels of Settings → AI that do all of it. Its value is the model's\nreference (`<provider>/<model>`), `\"\"` for the default.",
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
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
          "description": "`device` (the default: kept on this device) or `synced` (kept in the\nvault, the same on every device that syncs it). Never `synced` for a\n`secret`.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        }
      },
      "required": [
        "key",
        "type",
        "title"
      ]
    },
    "SettingOption": {
      "type": "object",
      "properties": {
        "value": true,
        "label": {
          "$ref": "#/$defs/LocalizedText"
        }
      },
      "required": [
        "value",
        "label"
      ]
    },
    "SettingsViewSpec": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "enum": [
            "spec",
            "app"
          ]
        },
        "entry": {
          "type": [
            "string",
            "null"
          ],
          "default": null
        }
      },
      "required": [
        "kind"
      ],
      "allOf": [
        {
          "if": {
            "required": [
              "kind"
            ],
            "properties": {
              "kind": {
                "const": "app"
              }
            }
          },
          "then": {
            "required": [
              "entry"
            ],
            "properties": {
              "entry": {
                "type": "string",
                "pattern": "[.]js$"
              }
            }
          },
          "else": {
            "properties": {
              "entry": {
                "type": "null"
              }
            }
          }
        }
      ]
    },
    "Menus": {
      "description": "A plugin's menus: by location (`editor`, `file`, `tab`) or by one of\nits submenus' ids, their entries.",
      "type": "object",
      "properties": {
        "editor": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/MenuEntry"
          }
        },
        "file": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/MenuEntry"
          }
        },
        "files": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/MenuEntry"
          }
        },
        "tab": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/MenuEntry"
          }
        },
        "canvas": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/MenuEntry"
          }
        },
        "new": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/MenuEntry"
          }
        },
        "block": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/MenuEntry"
          }
        },
        "header": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/MenuEntry"
          }
        },
        "pdf": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/MenuEntry"
          }
        }
      },
      "patternProperties": {
        "^[a-z0-9-]{1,40}$": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/MenuEntry"
          }
        }
      },
      "additionalProperties": false
    },
    "MenuEntry": {
      "description": "An entry of a menu: one of its commands (by id, or with an icon and a\ngroup), or one of its submenus.",
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "object",
          "properties": {
            "command": {
              "type": "string"
            },
            "icon": {
              "type": [
                "string",
                "null"
              ],
              "default": null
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
            },
            "group": {
              "description": "Entries of another group come after a separator.",
              "type": [
                "string",
                "null"
              ],
              "default": null
            }
          },
          "required": [
            "command"
          ]
        },
        {
          "type": "object",
          "properties": {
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
            },
            "group": {
              "type": [
                "string",
                "null"
              ],
              "default": null
            }
          },
          "required": [
            "submenu"
          ]
        }
      ]
    },
    "SubmenuSpec": {
      "description": "A submenu a plugin's menus may hold: a row opening its own entries\n(`menus.<id>`) and the items it sets with `atomd.menu.setItems`.",
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        },
        "icon": {
          "type": [
            "string",
            "null"
          ],
          "default": null
        }
      },
      "required": [
        "id",
        "title"
      ]
    },
    "CodeBlockSpec": {
      "description": "A fenced code block's language a plugin draws (`contributes.codeBlocks`).",
      "type": "object",
      "properties": {
        "language": {
          "type": "string"
        }
      },
      "required": [
        "language"
      ]
    },
    "MathSpec": {
      "description": "`contributes.math`: the plugin draws formulas (an object, for fields\nto come).",
      "type": "object",
      "properties": {
        "title": {
          "description": "What it writes formulas in (`Typst`, `AsciiMath`), as Settings\nnames it.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        }
      },
      "additionalProperties": false
    },
    "BlockSpec": {
      "description": "A block (`contributes.blocks`).",
      "type": "object",
      "properties": {
        "id": {
          "description": "Its id: lowercase letters, digits and `-` (`journal`). A table view\nnames it `<plugin>/<id>`; a note's code block is written in it as\nthe fence's language.",
          "type": "string"
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        },
        "surfaces": {
          "description": "Where it can be placed: `tableView`, `markdown` (a Markdown file's fenced block).",
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "kind": {
          "description": "How its table view is drawn: `spec` (or none), by the plugin's\nbackground code as data (`tableView(id, fn)`); or `app`, a panel:\nits own TSX app, [`Self::entry`], as a view of `kind: \"app\"` is.\nA block has one way of drawing: a panel is a table's view only.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "entry": {
          "description": "A panel's bundle (`kind: \"app\"`): a `.js` file in the package.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "source": {
          "description": "The TSX source atomd builds for this panel.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "component": {
          "description": "The component of the plugin's components part that draws it\n(`docs/plugin-components.md` 8.1), by its exported name. Where the\ncomponent can't run, its `kind` draws it: `\"spec\"` the background's\ncode, `\"app\"` a panel; with no `kind` it has no other drawing\n(desktop only, [`Self::sandbox_drawn`]). With a component a block\nmay be placed in notes whatever its kind.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "inputs": {
          "description": "What it needs, by name, in the order the binding form shows them.",
          "type": "object",
          "additionalProperties": {
            "$ref": "#/$defs/InputSpec"
          }
        }
      },
      "additionalProperties": false,
      "required": [
        "id",
        "title",
        "surfaces"
      ]
    },
    "InputSpec": {
      "description": "An input a block declares.",
      "type": "object",
      "properties": {
        "type": {
          "$ref": "#/$defs/InputKind"
        },
        "title": {
          "description": "What the binding form calls it; its name when none. Its\ntranslations are names a field is matched by too.",
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ]
        },
        "of": {
          "description": "A field's: the `table` input it is a field of.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "kinds": {
          "description": "A field's: the field types it takes (none: any).",
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
        },
        "access": {
          "description": "A table's: `read` (the default) or `write`. Binding one that writes\nis allowing the block to change that table.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "optional": {
          "description": "It may stay unbound: the block gets `null`.",
          "type": "boolean",
          "default": false
        },
        "default": {
          "description": "A value's when none is given.",
          "default": null
        },
        "options": {
          "description": "A choice's options.",
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
        }
      },
      "additionalProperties": false,
      "required": [
        "type"
      ]
    },
    "InputKind": {
      "description": "What a block's input binds to.",
      "oneOf": [
        {
          "type": "string",
          "enum": [
            "text",
            "number",
            "boolean"
          ]
        },
        {
          "description": "A table of a `.table` file.",
          "type": "string",
          "const": "table"
        },
        {
          "description": "A field of the table its `of` input binds.",
          "type": "string",
          "const": "field"
        },
        {
          "description": "A folder of the vault.",
          "type": "string",
          "const": "folder"
        },
        {
          "description": "A file of the vault.",
          "type": "string",
          "const": "file"
        },
        {
          "description": "One of its `options`.",
          "type": "string",
          "const": "choice"
        }
      ]
    },
    "EmbedSpec": {
      "type": "object",
      "properties": {
        "extensions": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      },
      "required": [
        "extensions"
      ]
    },
    "ThemeSpec": {
      "description": "A theme a plugin gives (`contributes.themes`): a theme file, shadcn's\n`cssVars` over atomd's (`themes/default.json`) and the note's element\n`styles`, at `path` in the plugin; a `.css` path is the same written\nas CSS.",
      "type": "object",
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
      ]
    },
    "IconPackSpec": {
      "description": "An icon pack a plugin gives (`contributes.iconPacks`): a folder of\n`<icon name>.svg` files, each replacing the atomd icon of that name.",
      "type": "object",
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
      ]
    },
    "WebClipSpec": {
      "description": "A plugin's readers for web clips (`contributes.webClip`): its script,\nwhich the share sheets' web view runs (it registers sites and formats\nwith `atomdSites`), the sites in it and the hosts each reads, and whether\nit registers a format.",
      "type": "object",
      "properties": {
        "script": {
          "description": "The script, inside the plugin.",
          "type": "string"
        },
        "sites": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/WebClipSiteSpec"
          }
        },
        "format": {
          "description": "It registers a format, run on every clip.",
          "type": "boolean",
          "default": false
        }
      },
      "required": [
        "script"
      ]
    },
    "WebClipSiteSpec": {
      "description": "A site a plugin reads (`contributes.webClip.sites`).",
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "name": {
          "$ref": "#/$defs/LocalizedText"
        },
        "hosts": {
          "description": "The hosts it reads: each, and any host under it (`xiaohongshu.com`\nreads `www.xiaohongshu.com`).",
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      },
      "required": [
        "id",
        "name",
        "hosts"
      ]
    },
    "ToolbarItemSpec": {
      "description": "A toolbar item a plugin gives (`contributes.toolbarItems`).",
      "type": "object",
      "properties": {
        "id": {
          "description": "Lowercase letters, digits and `-`; `<plugin id>.<id>` in layouts.",
          "type": "string"
        },
        "type": {
          "description": "`button` (the default), `toggle` (a button that shows on), `menu`\n(its `items` in a dropdown) or `popover` (a view of the plugin's).",
          "type": "string",
          "default": "button",
          "enum": [
            "button",
            "toggle",
            "menu",
            "popover"
          ]
        },
        "icon": {
          "description": "An icon name atomd knows.",
          "type": "string",
          "default": ""
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        },
        "command": {
          "description": "One of its commands, sent `atomd.commands.invoked` when pressed.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "run": {
          "description": "Or an editor command atomd runs itself (`toggleMark`…).",
          "anyOf": [
            {
              "$ref": "#/$defs/RunSpec"
            },
            {
              "type": "null"
            }
          ]
        },
        "when": {
          "description": "When it shows (a condition, `toolbar.rs`).",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "active": {
          "description": "When it shows on (a condition).",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "items": {
          "description": "A menu's items: its own item ids, `atomd.*`, `<plugin>.<item>`, `|`.",
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
        },
        "surfaces": {
          "description": "The surfaces it goes to by itself (default `[\"selection\"]`).",
          "type": [
            "array",
            "null"
          ],
          "items": {
            "type": "string"
          },
          "default": null
        },
        "width": {
          "description": "A popover's width (160 to 480, default 300).",
          "type": [
            "number",
            "null"
          ],
          "format": "float",
          "default": null
        }
      },
      "required": [
        "id",
        "title"
      ]
    },
    "RunSpec": {
      "description": "An editor command and its arguments (Tiptap's catalog).",
      "type": "object",
      "properties": {
        "command": {
          "type": "string"
        },
        "args": {
          "default": null
        }
      },
      "required": [
        "command"
      ]
    },
    "ToolbarLayoutSpec": {
      "description": "A toolbar layout a plugin gives (`contributes.toolbarLayouts`): item\nids for each surface it sets.",
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "name": {
          "$ref": "#/$defs/LocalizedText"
        },
        "layouts": {
          "type": "object",
          "additionalProperties": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "default": {}
        },
        "phone": {
          "description": "The phone's keyboard bar and panels (`crate::phone_layout`).",
          "anyOf": [
            {
              "$ref": "#/$defs/PhoneLayout"
            },
            {
              "type": "null"
            }
          ],
          "default": null
        },
        "nav": {
          "description": "The phone's navigation bar (`crate::phone_layout::NavLayout`).",
          "anyOf": [
            {
              "$ref": "#/$defs/NavLayout"
            },
            {
              "type": "null"
            }
          ],
          "default": null
        }
      },
      "required": [
        "id",
        "name"
      ]
    },
    "PhoneLayout": {
      "description": "A layout of the phone's keyboard chrome.",
      "type": "object",
      "properties": {
        "bar": {
          "description": "The bar's rows, top first: one or two.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/BarRow"
          }
        },
        "panels": {
          "description": "What the bar's `panel:<id>` keys open.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/Panel"
          }
        }
      },
      "required": [
        "bar"
      ]
    },
    "BarRow": {
      "description": "A row of the bar: its keys (a row that scrolls sideways), or keys at its\nstart, middle and end.",
      "anyOf": [
        {
          "type": "array",
          "items": {
            "$ref": "#/$defs/KeyRef"
          }
        },
        {
          "type": "object",
          "properties": {
            "leading": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/KeyRef"
              }
            },
            "center": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/KeyRef"
              }
            },
            "trailing": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/KeyRef"
              }
            },
            "scroll": {
              "description": "The middle scrolls sideways (its keys from the start), else its\nkeys are centered.",
              "type": "boolean"
            }
          }
        }
      ]
    },
    "KeyRef": {
      "description": "A key as written: an id, or an object.",
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "object",
          "properties": {
            "id": {
              "type": "string"
            },
            "span": {
              "type": [
                "integer",
                "null"
              ],
              "format": "uint8",
              "minimum": 0,
              "maximum": 255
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
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          "required": [
            "id"
          ]
        }
      ]
    },
    "Tint": {
      "description": "A key's color in a panel.",
      "type": "string",
      "enum": [
        "key",
        "fn"
      ]
    },
    "Panel": {
      "description": "A panel: a grid of keys in the keyboard's place.",
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "icon": {
          "description": "Its key's icon in the bar (an icon's name, `square-plus`).",
          "type": [
            "string",
            "null"
          ]
        },
        "title": {
          "description": "Its key's name.",
          "type": [
            "string",
            "null"
          ]
        },
        "columns": {
          "description": "Cells a row: 3 to 8, 6 when unset.",
          "type": [
            "integer",
            "null"
          ],
          "format": "uint8",
          "minimum": 0,
          "maximum": 255
        },
        "keys": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/KeyRef"
          }
        }
      },
      "required": [
        "id",
        "keys"
      ]
    },
    "NavLayout": {
      "description": "The phone's navigation bar on home and the lists it leads to\n(`docs/plugins.md`, Phone navigation bar): a capsule of up to three\nplaces at the start, and up to two at the end, the last of them on a\nfilled disc. A key names one of atomd's actions ([`NAV_ACTIONS`],\n`atomd.home`) or a ribbon button (`<plugin>.<ribbon id>`). The user's\nis setting `toolbar`, key `nav`; a plugin gives presets as a toolbar\nlayout's `nav`.",
      "type": "object",
      "properties": {
        "leading": {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "trailing": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
        }
      },
      "required": [
        "leading"
      ]
    },
    "RibbonSpec": {
      "description": "A button in the ribbon (`contributes.ribbon`): pressing it runs one of\nthe plugin's commands, or shows or hides one of its views (atomd does\nthat itself, without the plugin). atomd draws it from the manifest.",
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "icon": {
          "description": "An icon name atomd knows, or an `.svg` file in the package\n(`icons/graph.svg`).",
          "type": "string"
        },
        "title": {
          "$ref": "#/$defs/LocalizedText"
        },
        "command": {
          "description": "The command it runs…",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "view": {
          "description": "…or the view it opens (one of its `views`).",
          "type": [
            "string",
            "null"
          ],
          "default": null
        }
      },
      "required": [
        "id",
        "icon",
        "title"
      ]
    },
    "ViewSpec": {
      "description": "A view a plugin draws in a tab (`contributes.views`): views as data,\nin the spec vocabulary. Its tabs are `plugin:<plugin>/<id>`.",
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "title": {
          "description": "The tab's title until the plugin names it (`atomd.view.setTitle`).",
          "$ref": "#/$defs/LocalizedText"
        },
        "icon": {
          "description": "An icon name atomd knows.",
          "type": "string",
          "default": ""
        },
        "singleton": {
          "description": "At most one tab: opening it again focuses that tab.",
          "type": "boolean",
          "default": false
        },
        "placement": {
          "description": "Where it opens by default ([`ViewPlacement`]: `tab`, `left`, `right`,\n`bottom`); `tab` when none.",
          "type": [
            "string",
            "null"
          ],
          "default": null,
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
          ]
        },
        "kind": {
          "description": "How it is drawn: `spec` (the default), from what the plugin renders\nas data; or `app`, a panel: its own TSX app, [`Self::entry`].",
          "type": [
            "string",
            "null"
          ],
          "default": null,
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
          ]
        },
        "entry": {
          "description": "A panel's bundle in the package, as `nsh build` wrote it\n(`panels/board.js`).",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "source": {
          "description": "The TSX source atomd builds for this panel.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "lifecycle": {
          "description": "How long its tab lives (1.14.0): `tab` (the default), opened and\nclosed as any; or `panel`, a fixed panel in its dock, there while\nthe plugin is on, which the user hides but can't close (a\n`singleton` placed `left`, `right` or `bottom`).",
          "type": [
            "string",
            "null"
          ],
          "default": null,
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
          ]
        },
        "for": {
          "description": "A panel's documents (1.71.0): it is in its dock only while the\ndocument focused last is of one of these view types (`markdown`,\n`table`, `canvas`, `code`, `ui`, `plugin:<id>/<view>`); none: beside\nany document, and none.",
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
        },
        "extensions": {
          "description": "Files with these extensions (lowercase, without `.`) open in this\nview, a tab each, its state `{path}` (1.19.0).",
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
        },
        "role": {
          "description": "What focusing its tab means (1.32.0): `document`, it becomes the\nworkspace's current document (`atomd.workspace.getContext`); or\n`companion`, it reads the context and leaves it as it was (chats,\npanels about the open note). By default `document` for a view with\n`extensions`, else `companion`. Or `home` (1.34.0): the vault's\nhome page, a pinned tab the ribbon's top button opens; one tab\n(a singleton), in the main area, opening no files.",
          "type": [
            "string",
            "null"
          ],
          "default": null,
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
          ]
        },
        "drops": {
          "description": "What may be dropped on it from atomd (1.41.0, `docs/plugins.md`,\nDrops): `file`, `folder`. atomd shows where it lands while one is\ndragged over it and sends the drop as `atomd.view.action` `drop`.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/DropKind"
          },
          "default": []
        }
      },
      "required": [
        "id",
        "title"
      ],
      "allOf": [
        {
          "if": {
            "required": [
              "kind"
            ],
            "properties": {
              "kind": {
                "const": "app"
              }
            }
          },
          "then": {
            "required": [
              "entry"
            ],
            "properties": {
              "entry": {
                "type": "string",
                "pattern": "[.]js$"
              }
            }
          },
          "else": {
            "properties": {
              "entry": {
                "type": "null"
              }
            }
          }
        }
      ]
    },
    "DropKind": {
      "description": "What is dragged: a file (a note, a canvas, an image…) or a folder, as\nObsidian's `dragManager` names them.",
      "type": "string",
      "enum": [
        "file",
        "folder"
      ]
    },
    "AgentSpec": {
      "description": "An agent a plugin answers chats with (`contributes.agents`).",
      "type": "object",
      "properties": {
        "id": {
          "description": "`[a-z0-9-]+`, once in the plugin.",
          "type": "string"
        },
        "title": {
          "description": "Its name in the chat's agent picker.",
          "$ref": "#/$defs/LocalizedText"
        },
        "icon": {
          "description": "An icon name atomd knows, or an `.svg` file of the package.",
          "type": "string",
          "default": ""
        }
      },
      "required": [
        "id",
        "title"
      ]
    },
    "AgentToolSpec": {
      "description": "A tool the agent may call, run by the plugin (`contributes.agentTools`).",
      "type": "object",
      "properties": {
        "name": {
          "description": "What the model calls it: `[a-z][a-z0-9_]*`, at most 64, not one of\natomd's own ([`BUILTIN_TOOLS`]).",
          "type": "string"
        },
        "title": {
          "description": "Its name on the call's card; `name` when left out.",
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ]
        },
        "description": {
          "description": "What the model reads of it: what it does, when to call it.",
          "type": "string"
        },
        "parameters": {
          "description": "Its arguments, a JSON Schema of an object.",
          "default": {
            "type": "object",
            "properties": {}
          }
        },
        "writes": {
          "description": "It changes things: the user is asked first, as for atomd's own\nchanges (Settings → AI → Agent, permissions).",
          "type": "boolean",
          "default": false
        },
        "sequential": {
          "description": "The calls of its batch run one at a time.",
          "type": "boolean",
          "default": false
        }
      },
      "required": [
        "name",
        "description"
      ]
    },
    "AgentCommandSpec": {
      "description": "A `/` command of the chat (`contributes.agentCommands`): typed as the\nmessage's first word, it goes to the plugin, not the model.",
      "type": "object",
      "properties": {
        "name": {
          "description": "`[a-z][a-z0-9-]*`, at most 32, typed after `/`.",
          "type": "string"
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
        }
      },
      "required": [
        "name"
      ]
    },
    "AgentProviderSpec": {
      "description": "Models the plugin answers for (`contributes.agentProviders`; pi's\n`registerProvider`): they join the agent's model picker, and the\nplugin writes their replies (`provider` hook), reaching any service it\nmay (its own keys, OAuth, a local runtime). They all call tools.",
      "type": "object",
      "properties": {
        "id": {
          "description": "`[a-z][a-z0-9-]*`, at most 32.",
          "type": "string"
        },
        "name": {
          "description": "Its name in the picker; `id` when left out.",
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ]
        },
        "models": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/AgentModelSpec"
          }
        }
      },
      "required": [
        "id",
        "models"
      ]
    },
    "AgentModelSpec": {
      "description": "A model of a plugin's provider.",
      "type": "object",
      "properties": {
        "id": {
          "description": "What the plugin is told: 1 to 128 bytes, no `/`.",
          "type": "string"
        },
        "name": {
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "context": {
          "description": "Its context window, in tokens (128000 when left out): when the\nconversation is summarized.",
          "type": [
            "integer",
            "null"
          ],
          "format": "uint32",
          "minimum": 0,
          "default": null
        },
        "reasoning": {
          "description": "It thinks: the agent's thinking setting is passed on.",
          "type": "boolean",
          "default": false
        },
        "vision": {
          "description": "It reads images.",
          "type": "boolean",
          "default": false
        }
      },
      "required": [
        "id"
      ]
    },
    "MentionSourceSpec": {
      "description": "A source of the chat's `@` (`contributes.mentions`): what\nthe user may add to a message as context, whichever agent answers.\nThe plugin finds its items as the user types (`mention_search`) and\nsays what one is when the message goes (`mention_resolve`).",
      "type": "object",
      "properties": {
        "id": {
          "description": "`[a-z][a-z0-9-]*`, at most 32.",
          "type": "string"
        },
        "title": {
          "description": "Its name beside its items in the `@` menu; the plugin's name when\nleft out.",
          "anyOf": [
            {
              "$ref": "#/$defs/LocalizedText"
            },
            {
              "type": "null"
            }
          ]
        },
        "icon": {
          "description": "An icon's name (as the sidebar's), for its items.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        }
      },
      "required": [
        "id"
      ]
    },
    "SuggestSpec": {
      "description": "A list the editor shows as the user types after `trigger`\n(`contributes.suggest`), filled by the plugin (`atomd.suggest.query`).",
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "trigger": {
          "description": "1 to 3 characters, no letters, digits or spaces (```, `::`).",
          "type": "string"
        },
        "spaces": {
          "description": "The query may hold spaces.",
          "type": "boolean",
          "default": false
        },
        "startOfLine": {
          "description": "The trigger must start the line.",
          "type": "boolean",
          "default": false
        }
      },
      "required": [
        "id",
        "trigger"
      ]
    },
    "OpenPolicy": {
      "description": "`contributes.openPolicy`: rules as data, applied by atomd in Rust, so a\nclick never waits on a plugin.",
      "type": "object",
      "properties": {
        "click": {
          "description": "`here` (the default), `newTab`, `newTabBackground` or `split`.",
          "type": [
            "string",
            "null"
          ],
          "default": null,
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
          ]
        },
        "maxTabsPerGroup": {
          "description": "The most tabs a group of the center keeps when a note opens.",
          "type": [
            "integer",
            "null"
          ],
          "format": "uint",
          "minimum": 0,
          "default": null
        },
        "closeOldest": {
          "description": "Above `maxTabsPerGroup`, close the tab focused least recently\n(never a pinned one); else the limit is not kept.",
          "type": "boolean",
          "default": false
        }
      }
    },
    "EditorMarkSpec": {
      "description": "`contributes.editorMarks`: a pattern and how what it matches looks\n(`docs/editor-marks.md`). A field this atomd doesn't know is refused:\na plugin that needs a newer one says so (`minAtomdVersion`) rather\nthan half working.",
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "pattern": {
          "description": "A regular expression (Rust's `regex`: no look-around, no\nbackreferences, linear time).",
          "type": "string"
        },
        "flags": {
          "description": "`i`: case-insensitive.",
          "type": "string",
          "default": ""
        },
        "style": {
          "description": "The style, as `atomd.editor.decorate`'s."
        },
        "line": {
          "description": "The whole line holding a match, not the match.",
          "type": "boolean",
          "default": false
        },
        "show": {
          "description": "A named group of `pattern`: while the caret is outside the match,\nonly its text shows, the rest hidden.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "icon": {
          "description": "Drawn before the shown text, in place of the first hidden\ncharacter: one character today; a picture of the plugin's later\n.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "press": {
          "description": "A press on the mark sends `atomd.editor.markPressed`.",
          "type": "boolean",
          "default": false
        }
      },
      "additionalProperties": false,
      "required": [
        "id",
        "pattern",
        "style"
      ]
    },
    "MarginSpec": {
      "description": "`contributes.margins`: a column of cards beside the note's text.",
      "type": "object",
      "properties": {
        "id": {
          "description": "`[a-z0-9-]+`, once per plugin.",
          "type": "string"
        },
        "side": {
          "$ref": "#/$defs/MarginSide"
        },
        "title": {
          "description": "What it shows (the note's menu turns it off and on by this name).",
          "$ref": "#/$defs/LocalizedText"
        },
        "leaders": {
          "description": "When the lines from its cards to their text show: `hover` (the\ndefault), for the card or text the pointer is on; `always`, every\ncard's, faint, the lit one in the accent.",
          "$ref": "#/$defs/Leaders",
          "default": "hover"
        }
      },
      "required": [
        "id",
        "side",
        "title"
      ]
    },
    "MarginSide": {
      "description": "Which side of the note's text a margin is on.",
      "type": "string",
      "enum": [
        "left",
        "right"
      ]
    },
    "Leaders": {
      "description": "When a margin's lines from cards to text show.",
      "type": "string",
      "enum": [
        "hover",
        "always"
      ]
    },
    "Exposed": {
      "description": "A method other plugins may call (`contributes.api`), or a topic they\nmay hear (`contributes.events`), and what that takes of them.",
      "type": "object",
      "properties": {
        "method": {
          "description": "The method's name (`api`) or the topic (`events`).",
          "type": "string"
        },
        "requires": {
          "description": "The host API names its caller (or listener) must have been allowed:\nwhat it does for them, so that no plugin gets through another what\nit was not allowed. It must be said; `[]` for none.",
          "type": [
            "array",
            "null"
          ],
          "items": {
            "type": "string"
          }
        },
        "callers": {
          "description": "Only these plugins may call (hear) it; any that declares it when\nabsent.",
          "type": [
            "array",
            "null"
          ],
          "items": {
            "type": "string"
          },
          "default": null
        },
        "description": {
          "type": "string",
          "default": ""
        },
        "ui": {
          "description": "A UI spec may run it as an action, `<plugin>/<method>` (1.54.0,\n`docs/ui-specs.md`): from a user's gesture, as a command; atomd\ncalls it and the answer's `state` is set into the spec's.",
          "type": "boolean",
          "default": false
        },
        "harmless": {
          "description": "With `ui`: it only reads (no note, file or setting changed, nothing\nsent), so a spec may run it unasked, from a `watch` or an element\nshown (`on.show`), to load what it shows (1.54.0).",
          "type": "boolean",
          "default": false
        },
        "topic": {
          "description": "The method's name (`api`) or the topic (`events`).",
          "type": "string"
        },
        "listeners": {
          "description": "Only these plugins may call (hear) it; any that declares it when\nabsent.",
          "type": [
            "array",
            "null"
          ],
          "items": {
            "type": "string"
          },
          "default": null
        }
      },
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
      ]
    },
    "UriSpec": {
      "description": "`contributes.uri`: the actions addressed to this plugin by external links.",
      "type": "object",
      "properties": {
        "actions": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      },
      "additionalProperties": false,
      "required": [
        "actions"
      ]
    },
    "PasteSpec": {
      "description": "`contributes.editorPaste`: which pastes a plugin takes; also\n`contributes.linkPreview`, the links it previews (`drop` unused).",
      "type": "object",
      "properties": {
        "pattern": {
          "description": "A regular expression the pasted text must match somewhere (Rust's\n`regex`); none, every paste.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "flags": {
          "description": "`i`: case-insensitive.",
          "type": "string",
          "default": ""
        },
        "drop": {
          "description": "Text dropped into the note too.",
          "type": "boolean",
          "default": false
        }
      }
    },
    "UiComponentSpec": {
      "description": "A component a plugin adds to UI specs: a spec of the catalog's types\nwith props (`{\"$prop\": name}`, `{\"$bindProp\": name}` in it), events\n(its `fire` action) and slots (its `Slot` elements).",
      "type": "object",
      "properties": {
        "name": {
          "description": "Its name, capitalized (`Rating`): used as `<plugin>/Rating`.",
          "type": "string"
        },
        "description": {
          "type": "string",
          "default": ""
        },
        "props": {
          "type": "object",
          "additionalProperties": {
            "$ref": "#/$defs/UiPropSpec"
          }
        },
        "events": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
        },
        "slots": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
        },
        "spec": {
          "description": "Its spec: `{root, elements}`.",
          "type": "object",
          "additionalProperties": true
        }
      },
      "additionalProperties": false,
      "required": [
        "name",
        "spec"
      ]
    },
    "UiPropSpec": {
      "description": "A prop of a plugin's component.",
      "type": "object",
      "properties": {
        "type": {
          "description": "`text`, `number`, `bool`, `list` or `any` (the default).",
          "type": [
            "string",
            "null"
          ],
          "default": null
        },
        "values": {
          "description": "The words it takes, when one of a few.",
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
        },
        "required": {
          "type": "boolean",
          "default": false
        },
        "bindable": {
          "description": "It may be `{\"$bindState\": path}`, which its controls write.",
          "type": "boolean",
          "default": false
        },
        "description": {
          "type": "string",
          "default": ""
        }
      },
      "additionalProperties": false
    },
    "ExporterSpec": {
      "description": "A file type a plugin exports notes as (`contributes.exporters`).",
      "type": "object",
      "properties": {
        "id": {
          "description": "Its id, unique in the plugin (`html`).",
          "type": "string"
        },
        "title": {
          "description": "Its name in \"Export as <title>…\" (`HTML`).",
          "$ref": "#/$defs/LocalizedText"
        },
        "extension": {
          "description": "The exported file's extension, without the dot (`html`).",
          "type": "string"
        },
        "mime": {
          "description": "The file's media type (`text/html`), for the save dialog.",
          "type": [
            "string",
            "null"
          ],
          "default": null
        }
      },
      "additionalProperties": false,
      "required": [
        "id",
        "title",
        "extension"
      ]
    },
    "AttachmentsSpec": {
      "description": "`contributes.attachments`: the files pasted, dropped or picked into\nnotes a plugin hears of (`atomd.vault.attached`).",
      "type": "object",
      "properties": {
        "extensions": {
          "description": "Lowercase extensions without `.` (`png`); none, every file.",
          "type": "array",
          "items": {
            "type": "string"
          },
          "default": []
        }
      }
    },
    "StorageSpec": {
      "description": "A sync storage a plugin keeps (`contributes.storages`): the vault's\nkey → bytes store, each request answered by the plugin.",
      "type": "object",
      "properties": {
        "id": {
          "description": "Lowercase letters, digits and `-`.",
          "type": "string"
        },
        "title": {
          "description": "Its name in Settings → Sync (\"OneDrive\").",
          "$ref": "#/$defs/LocalizedText"
        },
        "description": {
          "description": "A line under it there.",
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
      "additionalProperties": false,
      "required": [
        "id",
        "title"
      ]
    },
    "MarkFormatSpec": {
      "description": "A way to copy a PDF's words or mark (`contributes.markFormats`): a\ntemplate of `{{text}}`, `{{comment}}`, `{{link}}`, `{{page}}`,\n`{{color}}` and `{{file}}`, no code.",
      "type": "object",
      "properties": {
        "id": {
          "description": "Its id, unique in the plugin (`callout`).",
          "type": "string"
        },
        "title": {
          "description": "Its name in the copy menu (\"Obsidian callout\").",
          "$ref": "#/$defs/LocalizedText"
        },
        "template": {
          "description": "What it writes (`> [!quote|{{color}}] [[{{link}}|p. {{page}}]]\\n> {{text}}`).",
          "type": "string"
        }
      },
      "additionalProperties": false,
      "required": [
        "id",
        "title",
        "template"
      ]
    },
    "ComponentsSpec": {
      "description": "A plugin's components part (`components`): its entry's source and the\nextension package built from it.",
      "type": "object",
      "properties": {
        "source": {
          "description": "The entry's source (`components.tsx`): its default export is what\nthe SDK's `components()` makes.",
          "type": "string"
        },
        "entry": {
          "description": "The extension package built from it (`components/components.nshpkg`).\nA development build writes the package's module beside it\n(`components/components.js`) and the names it exports\n(`components/components.json`).",
          "type": "string"
        }
      },
      "additionalProperties": false,
      "required": [
        "source",
        "entry"
      ]
    }
  }
}
```
