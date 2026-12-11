# Merged Cards for Glance

Keeps widgets that merge several sections into one card on the same scale.

A merged card is a widget whose content contains more than one
`<h3 class="section-title">`, for example the Movies card with **Recently
Watched** and **In Theatres & Upcoming** sections.

This is a **CSS plugin**: the plugin manager loads stylesheet entries the same
way as JavaScript plugins, so the install is identical to any other addon.

## Install

Add this entry to the `plugins` array in `~/.config/glance/plugins.json`:

```json
{
  "plugin": "rwendell/glance-addons:merged-cards",
  "version": false
}
```

No `config` is needed.

## How it works

The rules match any widget with more than one `.section-title`, not a page or
widget name:

- the first section starts at the card padding; later sections get the same
  1.5rem / 1rem vertical rhythm;
- list titles stay at `--font-size-h4`, even when the card sits in a full
  column where `.size-title-dynamic` would normally render at h3;
- metadata lines stay at `--font-size-h6`.

None of this changes the card title. Themes can keep styling `.section-title`
and `h2` as before; the plugin only normalizes the section rhythm and scale.
