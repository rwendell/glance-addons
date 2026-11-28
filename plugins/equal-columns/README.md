# Equal Columns for Glance

Equal-width page columns on the Media and Homelab pages.

This is a **CSS plugin**: the plugin manager loads stylesheet entries the same
way as JavaScript plugins, so the install is identical.

## Install

Add this entry to the `plugins` array in `~/.config/glance/plugins.json`:

```json
{
  "plugin": "rwendell/glance-addons:equal-columns",
  "version": false
}
```

No `config` is needed. The CSS targets the `media` and `homelab` page slugs.

## How it works

The manifest entry points at `dist/equal-columns.css`. The plugin manager loads
it as a stylesheet before importing the JavaScript plugins, and the rule only
applies at Glance's desktop breakpoint (1191px), so the stacked mobile layout is
untouched.

If you rename the pages, update the `href` selectors in the CSS:

```css
body:has(.nav-item-current[href="/media"]) ...
body:has(.nav-item-current[href="/homelab"]) ...
```
