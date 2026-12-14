---
name: commit-rules
description: Git commit rules for simple-chem-calc — pre-commit checks (tests, tsc, scoped lint), files to keep out of commits, and the one-line `prefix: content` English message format. Use this skill whenever you are about to run `git commit` in this repository, or the user says コミット / commit / コミットして / コミットメッセージ, even if they don't mention any rules. Also consult it before pushing, before opening a develop → main pull request (it bumps the app version), or when asked how commits work in this repo.
---

# Commit rules for simple-chem-calc

These rules capture how the user has been committing in this repo. Follow them so every commit looks the same and nothing broken or generated lands on `develop`.

## When to commit (and push)

- Commit only when the user explicitly asks (「コミットして」, "commit"). Finishing a change is not a request to commit: report the result and ask instead.
- Commit directly on `develop`. Changes reach `main` only through a develop → main pull request, which you open only when asked.
- Pushing is a separate decision. The user often defers it (「pushは後日」), so don't push unless they ask for a push in that request.

## Before committing: run the checks

Run these from the repo root and make sure all of them pass:

1. **Tests**: `bun run test`. All tests must pass.
2. **Type check**: `bunx tsc --noEmit -p .`. There must be no errors.
3. **Lint, only on the changed area**: `bunx eslint <changed directories or files>`. Do not lint the whole repo: a few older `react/no-unescaped-entities` errors outside the changed code would fail it for reasons unrelated to this commit.

If a check fails, don't commit. Show the user the failure, fix it if it comes from this change, and run the checks again. If a failure already existed before this change, tell the user and let them decide.

Don't run `bun run build` as part of committing. If the user asks for a build: their shell exports `NODE_ENV=development`, so run `NODE_ENV=production bun run build`. A build rewrites `next-env.d.ts`, so restore it with `git checkout next-env.d.ts` afterwards.

## What goes into the commit

- Review `git status` and `git diff` first, and stage files by name (`git add <paths>`), not with `git add -A` or `git add .`. Staging by name keeps unrelated or generated files out.
- Never commit:
  - `tsconfig.tsbuildinfo` or other `*.tsbuildinfo` files (build artifacts; they are already gitignored)
  - a `next-env.d.ts` that a build rewrote. Restore it instead.
  - `.env*` files, `.claude/settings.local.json` or anything else that may hold secrets or local settings
- Each commit should cover one topic. If the working tree mixes unrelated changes, propose splitting them into separate commits.

## Message format

The message is a single line, `<prefix>: <content in English>`, followed only by the attribution trailer. Don't add a body or bullet list: the user wants the subject to say it all.

```
<prefix>: <content in English>

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

- **prefix**: use `feat` for user-visible features, `fix` for bug fixes, `chore` for tooling, dependencies or config, `refactor` for code changes with no change in behavior, `test` for test-only changes, `docs` for documentation only, `perf` for performance improvements, and `revert` for undoing an earlier commit (e.g. `revert: add l18 page`). Use `chore` for build and CI changes too. Don't add a scope such as `feat(l18):`.
- **content**: English, lowercase, imperative, no trailing period, about 72 characters at most. Name the feature or page so the line stands alone, e.g. "support spreadsheet paste and reset button on phr page".
- **trailer**: add the `Co-Authored-By` line as the attribution guidance for this session gives it. If that guidance gives a different line, use that one.

Pass the message with a heredoc so the blank line before the trailer is kept:

```bash
git commit -m "$(cat <<'EOF'
feat: support spreadsheet paste and reset button on phr page

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
)"
```

## After committing

Run `git log --oneline -3` and `git status -sb`. Report the new commit hash and whether `develop` is now ahead of `origin/develop`, so the user knows a push is still pending.

## Before a develop → main pull request: bump the version

Every develop → main merge is a production deploy on Vercel, and each one counts up the version shown to users on the about page (`v0.01.05` style, formatted from `package.json`'s `version` in `next.config.ts`). So when the user asks for a develop → main PR, bump the version first, on `develop`:

1. Run `bun run version:patch`. It raises the last number only (`0.1.4` → `0.1.5`, shown as `v0.01.05`) and changes `package.json` alone: no git tag, no commit.
   - Run `bun run version:minor` instead (`0.1.5` → `0.2.0`) only when the user asks for a minor version up. Never change the major number unless the user asks.
2. Commit just `package.json` as its own commit, following the rules above: `chore: bump version to v0.01.05`, using the displayed form of the new version.
3. Push `develop` (the PR request covers this push), then open the PR. Mention the new version in the PR title or description.

Bump once per PR. If a develop → main PR is already open and more commits are added to it, don't bump again. Don't bump for ordinary commits or pushes to `develop`: those are preview deploys, not releases.
