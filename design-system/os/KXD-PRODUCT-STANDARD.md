# KXD product standard (One of one)

Permanent reference for KXD OS and future KXD software.

## Visual identity

- Official gold accent: `#C2AA72`
- Dark foundation: Obsidian `#101113`, Carbon `#191B1F`, Graphite `#303238`, Platinum `#F3F2EE`
- Gold is selective: primary actions, meaningful emphasis, not decoration on every surface
- Typography and spacing carry the brand as much as color

## Product language

Follow `docs/KXD-OS-PRODUCT-LANGUAGE.md`. Prefer Today, Sales, Discover, Prospects, Workspace, Review.

Avoid command-center framing, radar/engine/hub marketing names in user-visible copy.

## Architecture

- One semantic token system: `design-system/os/flagship/`
- Flagship active on `<html class="kxd-flagship-experience">` drives `--kxd-os-*` tokens
- Isolated development (`KXD_SALES_DEV_ISOLATED=1`): Flagship is the default experience; classic comparison is opt-in
- Production: classic remains until explicit release authorization

## Acceptance

See `docs/KXD-PRODUCT-ACCEPTANCE-RUBRIC.md`. Founder visual approval is required for release; engineering tests do not substitute.