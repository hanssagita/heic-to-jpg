@AGENTS.md

## Claude Code

- `/loop-engineering <goal>` runs the loop.
- Use the `loop-checker` subagent for the final check. The session that wrote the code does not approve it.
- A hook formats each file you edit with Prettier or rustfmt, so do not run formatters by hand.
