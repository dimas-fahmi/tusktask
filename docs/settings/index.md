# Settings Components

This documentation will cover how to use our UI primitives for building settings/preferences blocks.

The use of this primitives are mandatory to keep settings/preferences blocks consistent across every routes in the app.

## Composition

```
Setting
├── SettingItem / SettingItemButton
│   ├── SettingItemInfo
│   └── SettingItemAction
└── SettingItem / SettingItemButton
    ├── SettingItemInfo
    └── SettingItemAction
```

## Components

### `Setting`

Section container. Renders an optional title + a card that holds the items.

**Props**

- `title?: string` — small muted header above the card
- accepts all standard `div` props

```tsx
<Setting title="Appearance">{/* items */}</Setting>;
```

---

### `SettingItem`

Single non-clickable row. Use when the row itself is not interactive (actions live in the right side).

**Props**

- `variant?: "default" | "destructive"`
- accepts all standard `div` props

```tsx
<SettingItem>
  <SettingItemInfo icon={IconPalette} name="Theme" />
  <SettingItemAction>{/* switch / select / button */}</SettingItemAction>
</SettingItem>;
```

Automatic bottom border is applied on every item except the last.

---

### `SettingItemInfo`

Left side of a row (icon + label).

**Props**

- `icon?: TablerIcon`
- `name?: string` (falls back to `"Name"`)

```tsx
<SettingItemInfo icon={IconBrandGithub} name="GitHub" />;
```

---

### `SettingItemAction`

Right side of a row. Just a flex container for buttons, switches, chevrons, etc.

```tsx
<SettingItemAction>
  <Button size="sm">Edit</Button>
</SettingItemAction>;
```

---

### `SettingItemButton`

Fully clickable row. Use instead of `SettingItem` when the whole row should respond to click (navigation, logout, etc.).

Same `variant` support as `SettingItem`, plus hover/focus styles.

```tsx
<SettingItemButton onClick={goToProfile}>
  <SettingItemInfo icon={IconUser} name="Profile" />
  <SettingItemAction>
    <SettingChevronRight />
  </SettingItemAction>
</SettingItemButton>;
```

---

### `SettingChevronRight`

Small muted right chevron. Convenience export.

```tsx
<SettingChevronRight />;
```

---

### `RenderBlock` (deprecated)

Do not use in new code. Prefer composing with `Setting` directly.

```tsx
// old
<RenderBlock title="..." items={[...]} />

// current
<Setting title="...">
  {/* render items here */}
</Setting>
```

---

## Usage Patterns

### Standard action row (button on the right)

```tsx
<SettingItem>
  <SettingItemInfo icon={IconBell} name="Notifications" />
  <SettingItemAction>
    <Switch checked={enabled} onCheckedChange={setEnabled} />
  </SettingItemAction>
</SettingItem>;
```

### Navigation / detail row

```tsx
<SettingItemButton onClick={() => openDialog()}>
  <SettingItemInfo icon={IconPalette} name="Theme" />
  <SettingItemAction className="gap-2">
    <span className="text-sm opacity-60">Dark</span>
    <SettingChevronRight />
  </SettingItemAction>
</SettingItemButton>;
```

### Destructive row

```tsx
<SettingItem variant="destructive">
  <SettingItemInfo icon={IconTrash} name="Delete Account" />
  <SettingItemAction>
    <Button variant="destructive" size="sm">
      Delete
    </Button>
  </SettingItemAction>
</SettingItem>;
```
