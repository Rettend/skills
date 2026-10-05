# skills

Skills for OpenCode V2, maintained in `rettend/skills`.

- **[UI and writing](skills/ui/SKILL.md)** — Build useful interfaces and write in simple language. Includes examples from OpenCode's desktop UI.
- **[Project](skills/project/SKILL.md)** — A versioned stack guide with brief change summaries and links to docs, agent skills, release notes, and integration references. Covers Bun, Solid 2, Marko 6, Cloudflare, auth, and AI tooling.

## Use in OpenCode

Clone or download the repository. Add its **absolute `skills` directory** to the `skills` array in your global `~/.config/opencode/opencode.jsonc` or a project's `opencode.jsonc`. Keep any existing entries:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "skills": ["/absolute/path/to/skills/skills"],
}
```

On Windows, use a path such as `C:/projects/skills/skills`. OpenCode resolves relative skill sources from its active working directory, so use an absolute path when sharing these skills across projects.

OpenCode can select these skills from their descriptions. To request one explicitly:

```text
@ui simplify this settings panel
@ui make this guide easier to follow
@project set up a Marko app on Cloudflare
@project add an agent using Pi Agent Core
@project recheck the Cloudflare compatibility notes
```

Alternatively, copy each chosen skill directory into `.opencode/skills/` for one project or `~/.config/opencode/skills/` for all projects. Copy its references too. Updating a copy means replacing that copy with the newer files; a configured source directory reads your current checkout.

See [OpenCode V2 skills](https://opencode.ai/v2/docs/skills) for discovery and precedence.

## How the guidance stays current

UI contains design and writing guidance. Project lists stack versions, important changes, and useful resources. Focused references cover integration details and dated compatibility notes.

Gotchas describe the affected versions, a workaround, and how to check for a fix. Revisit them when upgrading the tool. `bun run review` lists the next review date for each reference.

To refresh a reference, check its sources and try the relevant examples. Record the result and version, update the review date, and remove workarounds that are no longer needed.

## Work on this project

No dependencies are needed beyond Bun.

When OpenCode runs from this repository's root, `opencode.jsonc` loads the local skills for development.

```sh
bun run check
bun run review
```

`check` validates skill metadata, local Markdown links, and review dates.

```text
skills/
  ui/
    SKILL.md
    references/
  project/
    SKILL.md
    references/
scripts/
```

The small entrypoint plus focused references layout was inspired by [dmmulroy/cloudflare-skill](https://github.com/dmmulroy/cloudflare-skill).
