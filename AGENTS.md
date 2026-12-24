# Demo-Tools working agreement

This repository hosts reusable business demos for Indonesian business owners. The initial audience is trucking operators with roughly 6–50 vehicles. Preserve the existing Vue, TypeScript, Tailwind, Purdia components and independent demo routes. Keep all demo data fictional. Use Indonesian labels, id-ID rupiah and explicit units. No external calls from demo features unless specifically requested.

Before editing, read relevant module docs, inspect git status, current branch and uncommitted work. Preserve unrelated edits and routes. Use an isolated feature branch. Never put tokens, real customer details or confidential reports into the repository. Do not merge, publish, send messages, purchase services or create infrastructure unless requested.

Use Node 22 and npm at the workspace root. Run npm ci for a clean setup. Verify focused tests, build, lint and relevant browser flows. Compare unrelated failures with the baseline. Never claim checks that did not run. Document changes and remaining blockers in docs/trucking-handoff.md with the branch, commands, results, and next action. Keep this short and current.