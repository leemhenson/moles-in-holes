---
name: commit
description: Commit all unstaged changes with a well-crafted commit message
disable-model-invocation: true
---

Commit all current changes (staged and unstaged) to git. Follow these steps:

1. Run `git status` and `git diff` in parallel to understand what has changed.
2. Stage all changes with `git add -A`.
3. Write a concise commit message that summarises the change. Use conventional commit style (e.g. `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`). Keep the subject line under 72 characters. Add a body only if the change is non-obvious.
4. Create the commit. Always pass the message via a HEREDOC and always include the co-author trailer:

```
git commit -m "$(cat <<'EOF'
<subject line>

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
EOF
)"
```

5. Run `git status` after committing to confirm success.
