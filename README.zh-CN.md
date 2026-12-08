# Dinox 导入

把你的 [Dinox](https://dinox.info) 笔记导入 atomd 笔记库，并保持更新。[English](README.md)

1. 在 Dinox 打开 **设置 → 同步设置 → API Token**，复制 Token。
2. 在 atomd 打开 **设置 → 插件 → Dinox 导入 → 选项**，填入 **Dinox API Token**（只保存在本设备）。
3. 在快速搜索运行 **从 Dinox 导入**，或在选项页按 **从 Dinox 导入**。

第一次导入全部笔记；之后只拉取上次以来的变化（时间点随笔记库同步，另一台设备会接着来）。**从 Dinox 重新导入全部** 会重新检查每一条，并询问是否把 Dinox 已删除的笔记移到废纸篓。

## 笔记的样子

- `<文件夹>/<卡片盒路径>/<标题>.md`（可关闭按卡片盒分文件夹；文件夹默认 `Dinox`）。
- Front matter：`title`、`dinox_id`、`tags`、`dinox_boxes`、`created`、`updated`、`dinox_type`（剪藏）、子卡片的 `dinox_parent` 与 `parent: "[[…]]"`、录音的 `dinox_audio`。
- 图片和录音默认下载到笔记的附件文件夹（`<笔记>.assets/`）。
- 按 `dinox_id`（或 Dinox Obsidian 插件写的 `noteId`）找到笔记，移动过也能找到。Dinox 里有变化时会覆盖；在 front matter 加 `ignore_sync: true` 可保留你自己的版本。

插件只读取 Dinox OpenAPI（`aisdk.chatgo.pro/api/openapi/notes/sync`），不会写回 Dinox。
