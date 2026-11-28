# Equal Columns for Glance

Equal-width columns on pages whose layout is **small / full / small**. Pages
with a different column pattern are left alone.

This is a **CSS plugin**: the plugin manager loads stylesheet entries the same
way as JavaScript plugins, so the install is identical to any other addon.

## Install

Add this entry to the `plugins` array in `~/.config/glance/plugins.json`:

```json
{
  "plugin": "rwendell/glance-addons:equal-columns",
  "version": false
}
```

No `config` is needed.

## How it works

The rule matches the page-column structure, not page names, so it works on any
Glance setup with a small/full/small page. It only applies at Glance's desktop
breakpoint (1191px); the stacked mobile layout is untouched.
