# Antigravity Superpowers & GSD Core Setup

## Environment Inspection

- **Node.js**: `v24.15.0`
- **npm**: `11.12.1`
- **Antigravity CLI (`agy`)**: Not installed / not found in `PATH` (`which agy` returned `agy not found`; `mdfind "kMDItemFSName == 'agy'"` returned no matches).
- **Pre-existing Global Skills (`~/.gemini/config/skills/`)**: `unslop`
- **Pre-existing Global Plugins (`~/.gemini/config/plugins/`)**: `android-cli-plugin`, `chemistry`, `chrome-devtools-plugin`, `firebase`, `genomics`, `google-antigravity-sdk`, `modern-web-guidance-plugin`, `science-overview`, `scientific-literature`, `structural-biology`
- **NEXORA Workspace Skills (`/Users/apple/Desktop/NEXORA/.agents/skills/`)**: `improve-animations`, `improve-ui`, `ui-skills-root`, `ui-ux-pro-max`

---

## 1. GSD Core (`@opengsd/gsd-core`) — Installed

GSD Core was installed globally for Antigravity (user-level config only, no NEXORA `package.json` or source changes) using:

```bash
npx --yes @opengsd/gsd-core@latest --antigravity --global
```

### Installed Version & Paths

- **Version**: `1.25.0` (`/Users/apple/.gemini/antigravity/gsd-core/VERSION`)
- **Runtime Marker**: `antigravity` (`/Users/apple/.gemini/antigravity/.gsd-runtime`)
- **Skills**: `73` `gsd-*` skills installed to `/Users/apple/.gemini/config/skills/` (coexisting with `unslop`)
- **Core Assets**: `/Users/apple/.gemini/antigravity/gsd-core/` (`agents/`, `bin/`, `commands/`, `contexts/`, `references/`, `templates/`, `workflows/`)
- **Hooks**: `/Users/apple/.gemini/antigravity/hooks/` (bundled hooks + `hooks/lib/` + `hooks/package.json`)
- **Defaults**: `/Users/apple/.gsd/defaults.json` (`{"resolve_model_ids": "omit", "runtime": "antigravity"}`)
- **MCP Companion Server**: `gsd` registered in Antigravity MCP config

### Verification

```bash
ls -1 ~/.gemini/config/skills/ | grep -c '^gsd-'   # 73
cat ~/.gemini/antigravity/gsd-core/VERSION        # 1.25.0
cat ~/.gsd/defaults.json                          # {"resolve_model_ids": "omit", "runtime": "antigravity"}
```

---

## 2. Official Superpowers (`obra/superpowers`) — Blocked on Missing `agy` CLI

- **Command**: `agy plugin install https://github.com/obra/superpowers`
- **Status**: **Blocked** — `agy` CLI is not installed on this machine (`zsh: command not found: agy`).
- **Existing Check**: Neither `superpowers` nor `using-superpowers` is present in `~/.gemini/config/plugins/` or `~/.gemini/config/skills/`.
- **Next Step (once `agy` CLI is installed)**:
  ```bash
  agy plugin install https://github.com/obra/superpowers
  agy plugin list
  ```
  Then verify `using-superpowers` is discoverable under `~/.gemini/config/plugins/` or `~/.gemini/config/skills/`.

---

## 3. Coexistence & NEXORA Isolation

- No changes were made to `/Users/apple/Desktop/NEXORA/package.json`, lockfiles, or NEXORA application source files.
- Existing global skill (`~/.gemini/config/skills/unslop`) and existing global plugins (`~/.gemini/config/plugins/*`) were preserved.
- Project-level skills in `/Users/apple/Desktop/NEXORA/.agents/skills/` (`improve-animations`, `improve-ui`, `ui-skills-root`, `ui-ux-pro-max`) remain untouched.
