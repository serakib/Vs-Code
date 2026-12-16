# Personal Digital Workspace

A VS Code-inspired personal website for exploring verified websites, GitHub projects, experiments and public online work. It is a standalone Vite application and is separate from the Medical Admission Tracker product itself.

## Interface

- VS Code-like title bar, Activity Bar, Explorer, editor area, tabs, breadcrumbs, integrated terminal and status bar.
- File-tree navigation grouped into Profile, Websites, Projects, GitHub, Workspace, Connected and Contact sections.
- Multiple open tabs with switching and closing.
- Command Palette with Ctrl/Cmd + Shift + P.
- Sidebar and terminal visibility controls, light/dark theme toggle and responsive mobile navigation.
- Animated pointer treatment on fine-pointer devices and a lightweight Three.js ambient particle scene.
- Reduced-motion CSS support and a touch-friendly fallback.

## Workspace content

- Introduction and about pages describe the purpose of the workspace without inventing personal biography.
- Technologies page is explicitly starter data and must be updated only with the owner's confirmed stack.
- Website index currently includes the confirmed Medical Admission Tracker deployment and source repository.
- Public GitHub profile, repository list and recent repository update dates are loaded from GitHub's public API for the account `serakib`.
- Connected platforms lists only verified public links.
- Workspace guide, keyboard shortcuts, privacy notes and roadmap explain how the site works.
- Additional projects and social profiles should be added only after their exact URLs and descriptions are confirmed.

## Interactive elements

- Safe simulated terminal: supports help, about, websites, projects, github, profile, games, explore, clear and date. It does not execute shell commands.
- Spark Collector mini-game: click the five glowing objects to collect them; restart is available.
- Website preview: embeds the published website when the remote site allows framing; the direct link remains available.
- Command Palette: searches the available workspace actions.
- Three.js scene is decorative ambient motion, not a required interaction; the workspace remains usable if WebGL is unavailable.

## Data and privacy

- GitHub API requests use public endpoints only.
- No access token, password, private repository or private account data is embedded.
- GitHub API rate limits or network failures may temporarily prevent profile and repository panels from loading.
- The terminal is simulated and cannot run operating-system commands.
- Do not add unverified achievements, statistics, contact details, social links or project claims.

## Development

Requirements: Node.js 20.19+ or 22.12+ (Vite 7).

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Next improvements

- Add verified projects with screenshots, technology tags, descriptions and live/source links.
- Improve Explorer context menus, panel resizing, split editor behavior and keyboard navigation.
- Add more original mini-games, puzzles and hidden discoveries without obscuring the real work.
- Expand the 3D explorer with a reduced-motion and low-power fallback.
- Add further public profiles only when the owner supplies or confirms the URLs.
- Run local production build, browser checks and mobile/accessibility checks before deployment.

## Deployment

No deployment is configured or claimed by this repository update.