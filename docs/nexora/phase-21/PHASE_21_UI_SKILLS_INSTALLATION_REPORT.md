# Phase 21 — UI Skills Installation & Usage Report

## 1. Local Installed Skills Inspected

The following Antigravity skills were already installed in `.agents/skills/`:

- `.agents/skills/ui-skills-root/SKILL.md`
- `.agents/skills/improve-ui/SKILL.md`
- `.agents/skills/improve-animations/SKILL.md`
- `.agents/skills/ui-ux-pro-max/SKILL.md`

## 2. `https://ui-skills.com/` CLI Query & Selected Guidance

Using `npx -y ui-skills categories`, `npx -y ui-skills list --category craft`, and `npx -y ui-skills list --category visual`, we selected two narrow, task-specific skills per the `ui-skills-root` selection limit (<= 3 skills):

1. **`pbakaus/layout`** (`npx -y ui-skills get pbakaus/layout`): Applied its spatial thesis — prioritize the primary reading/task path (Email + Password / Create Account form first), separate secondary alternative auth methods (`OR CONTINUE WITH`, social row, and Email OTP toggle) at the bottom, and use deliberate spacing rhythm (`gap`, tight vs. generous intervals) rather than repetitive containers.
2. **`emilkowalski/emil-design-eng`** (`npx -y ui-skills get emilkowalski/emil-design-eng`): Applied crisp `190ms` GPU-composited form transitions, interruptible state changes, `prefers-reduced-motion` support, and visual polish checks.
