# skills

Skills for OpenCode V2.

- **[UI and writing](skills/ui/SKILL.md)** — Maximally useful UI without decoration. Simple, natural writing.
- **[Project](skills/project/SKILL.md)** — Preferred stack, versions, docs, and skills.

## Use in OpenCode

Clone this repo and add its `skills` directory to `~/.config/opencode/opencode.jsonc`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "skills": ["/absolute/path/to/skills/skills"],
}
```

Use an absolute path, such as `C:/projects/skills/skills` on Windows. Keep any existing skill sources. Edits in your checkout apply automatically.

OpenCode loads skills when relevant. You can also ask directly:

```text
@ui make this guide easier to follow
@project set up a Marko app on Cloudflare
```

For project-only setup, use that project's `opencode.jsonc`. See [OpenCode's skill docs](https://opencode.ai/v2/docs/skills) for other options.

## Maintenance

```sh
bun run check   # Check metadata, links, and dates
bun run review  # List review dates
```

Requires Bun. When updating version notes, check upstream sources and remove workarounds that are no longer needed.

Inspired by [dmmulroy/cloudflare-skill](https://github.com/dmmulroy/cloudflare-skill).
