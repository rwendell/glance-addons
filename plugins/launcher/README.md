# Launcher for Glance

A command-palette search over the dashboard's own links. Press `/` or use the
Search button in the header. On first open it reads each nav page's content API
and indexes every monitor and bookmark link, plus the pages themselves.

No config.

## Install

Add this entry to the `plugins` array in `~/.config/glance/plugins.json`:

```json
{
  "plugin": "rwendell/glance-addons:launcher",
  "version": false
}
```

## Behavior

- `/` opens the launcher unless focus is in a text field.
- The header button opens it too.
- `↑` / `↓` move, `Enter` opens the selected item, `Esc` closes.
- `Ctrl`/`Cmd` + `Enter` opens the selected item in a new tab.
- Pages come from the nav, so new pages are indexed automatically.
- Only monitor and bookmark links are indexed; RSS article links are ignored.
- The index is cached for the page session.
- The palette matches the Kissa theme and respects reduced-motion preferences.
