# aur

AUR package management skills for building and maintaining Arch User Repository packages.

## Description

Skills for bumping an AUR package's version and scaffolding new packages.

## Skills

- [`bump-version`](skills/bump-version/SKILL.md): bump the package version, update checksums and `.SRCINFO`, commit and push
- [`create-aur-package`](skills/create-aur-package/SKILL.md): scaffold a new AUR package

## Installation

### From Local Marketplace

1. Add this directory as a local marketplace:
   ```bash
   /plugin marketplace add local ~/workspace/asermax/claude-plugins
   ```

2. Install the plugin:
   ```bash
   /plugin install aur
   ```

### Direct Installation

```bash
/plugin install ~/workspace/asermax/claude-plugins/aur
```

