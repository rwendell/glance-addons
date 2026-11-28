# Equal Columns for Glance

Makes the page columns share the available width equally on desktop. Glance's
layout requires at least one `full` column, so pages that would look better with
three equal columns cannot express that in YAML; this plugin adds the missing
layout without changing the page definition.

It only changes column widths. Below the breakpoint Glance's normal stacked
mobile layout is left untouched.

## Install

Add this entry to the `plugins` array in `~/.config/glance/plugins.json`:

```json
{
  "plugin": "rwendell/glance-addons:equal-columns",
  "version": false,
  "config": {
    "pages": ["homelab"]
  }
}
```

Standalone: copy `dist/equal-columns.js` to `~/.config/glance/assets/`.

```yaml
document:
  head: |
    <script type="module">
      import setup from "/assets/equal-columns.js";
      setup({ pages: ["homelab"] });
    </script>
```

## Configuration

| Option | Required | Default | Description |
| ------ | -------- | ------- | ----------- |
| `pages` | yes | | Page slugs to affect, for example `["homelab"]`. |
| `minWidth` | no | `1191` | Desktop breakpoint in pixels. Keep it at Glance's breakpoint (1191) so the mobile layout is not affected. |

## Notes

- The plugin waits for the page columns to be rendered before marking them.
- It adds a single `<style>` element with the breakpoint rule; removing the
  plugin entry removes the effect.
