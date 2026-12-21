# atomd.menu

### atomd.menu.setItems

Fills its submenus (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { submenu: string; items: MenuItem[] | null }
Result: null
```

### atomd.menu.show

Shows menus of its own (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { items: ({ id: string; label: string; icon?: string; checked?: boolean; disabled?: boolean; danger?: boolean } | { separator: true })[]; at?: { x: number; y: number } }
Result: string | null
```

### atomd.menu.showFile

Shows atomd's menus of your files (API 2.0). Use call. Grant via name or matching pattern in capabilities.host.

```ts
Data: { path: string; inside?: boolean; at?: { x: number; y: number } }
Result: null
```
