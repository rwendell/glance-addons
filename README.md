# Glance Addons

Plugins and widgets for [Glance](https://github.com/glanceapp/glance).

## Plugins

| Plugin | Version | Description |
| ------ | ------- | ----------- |
| [Plugin Manager](plugins/plugin-manager/) | 4.1.0 | Resolves and loads the other plugins in the browser. |
| [Same Tab](plugins/same-tab/) | 1.0.1 | Opens links in the current tab by default. |
| [Equal Columns](plugins/equal-columns/) | 1.3.1 | Equal-width columns on small/full/small pages (CSS plugin). |
| [Merged Cards](plugins/merged-cards/) | 1.0.0 | Consistent section rhythm and title scale for merged cards (CSS plugin). |
| [Launcher](plugins/launcher/) | 1.0.4 | Command-palette search over dashboard links. |
| [Collapsible CSS](plugins/collapsible/) | 1.0.0 | Hides collapsible widget content until expanded (CSS plugin). |
| [Collapsible](plugins/collapsible/) | 1.0.0 | Adds expand/collapse controls to collapsible widgets. |
| [Enhanced Search](plugins/search-enhanced/) | 2.0.0 | Opens URLs from the search bar and shows Google suggestions. |
| [Theme Switcher](plugins/theme-switcher/) | 3.0.1 | Switches a colorscheme's light and dark palettes. Adds a light/dark/system control to the header. |

## Widgets

Widgets are `custom-api` YAML files. Copy a `widget.yml` into your config and
`$include` it, or paste the YAML into `glance.yml`. The plugin manager does not
install widgets.

| Widget | Description |
| ------ | ----------- |
| [AniList](widgets/anilist/) | Current anime and manga progress from AniList. |
| [GitHub Updates](widgets/github-updates/) | Recently updated GitHub repositories. |
| [Hardcover](widgets/hardcover/) | Recent reading activity from Hardcover. |
| [Infinite Backlog](widgets/infinite-backlog/) | Games currently playing on Infinite Backlog. |

See [widgets/](widgets/) for usage and layout.

## Install

Linux and macOS:

```sh
curl -fsSL https://raw.githubusercontent.com/rwendell/glance-addons/main/install/install.sh | sh
```

Windows:

```bat
curl.exe -fsSL https://raw.githubusercontent.com/rwendell/glance-addons/main/install/install.cmd | cmd
```

See [Plugin Manager](plugins/plugin-manager/) for the generated `glance.yml`, manual setup, and `plugins.json`.

## Development

See [scripts/README.md](scripts/README.md) for releasing the plugin manager and
pinning its URL locally.

## Launching Glance

Optional systemd and Windows startup templates live in [`launch/`](launch/).
They read widget profile values from `~/.config/glance/glance.env`.

## Loading plugins without Plugin Manager

Plugins are ES modules. Copy them into your Glance assets directory (`~/.config/glance/assets/` by default) and load them directly:

```yaml
#glance.yml
document:
  head: |
    <link rel="stylesheet" href="/assets/themes/kissa.css">
    <script type="module">
      import setupTheme from "/assets/theme-switcher.js";
      import setupSearch from "/assets/search-enhanced.js";
      setupTheme({ colorscheme: "kissa" });
      setupSearch({ suggestions: true });
    </script>
```
