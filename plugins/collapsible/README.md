# Collapsible for Glance

Widgets with the `glance-collapsible` class start collapsed and get a toggle
button in their header. The open/closed state is remembered per page and widget
title.

It is two addons so the content can be hidden before first paint:

- `collapsible-css` hides the content (a CSS plugin).
- `collapsible` adds the toggle button and restores the saved state (a JS plugin).

## Install

Add both entries to the `plugins` array in `~/.config/glance/plugins.json`:

```json
{
  "plugin": "rwendell/glance-addons:collapsible-css",
  "version": false
},
{
  "plugin": "rwendell/glance-addons:collapsible",
  "version": false
}
```

## Usage

Add `css-class: glance-collapsible` to any widget you want collapsed:

```yaml
- type: monitor
  css-class: glance-collapsible
  title: Infrastructure
  sites: ...
```

The widget header stays visible; click the ▸ button to expand it and ▾ to
collapse it again.
