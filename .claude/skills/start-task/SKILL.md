---
name: start-task
description: Start a new piece of work the way CONTRIBUTING.md asks - update main, create a correctly named branch, and link the GitHub Issue - while explaining each git command to a beginner. Use when the user wants to start a feature, fix, or any new task.
argument-hint: "[issue number or short description]"
disable-model-invocation: true
---

# Start a task

The user is a beginner computer science student. Run each step yourself, but **before every command,
say in one plain sentence what it does and why**. After the step, say what changed. Keep explanations short.

## 1. Understand the task

- If `$ARGUMENTS` is an issue number, read it with `gh issue view <number>` and summarize it in 2-3 sentences.
- If it is a description, check for a matching open issue with `gh issue list --search "<words>"`.
  If none exists, offer to create one with `gh issue create` (every task should have an Issue, per CONTRIBUTING.md).
  Ask before creating it.
- If nothing was given, ask what they want to work on.

## 2. Make sure the working tree is clean

Run `git status`. If there are uncommitted changes, stop and explain the choices (commit them, stash them,
or discard them). Never discard work without the user saying so.

## 3. Get the latest main

```bash
git checkout main
git pull
```

Explain: `main` always holds the working app; pulling makes your branch start from everyone's latest work.

## 4. Create the branch

Pick the prefix from the kind of work: `feat/` new feature, `fix/` bug fix, `docs/` documentation,
`chore/` tooling or cleanup, `test/` tests, `refactor/` restructuring.
Name it `<prefix>/<issue-number>-<two-to-four-words>`, lowercase with hyphens, for example `feat/12-profile-page`.

```bash
git checkout -b <branch-name>
```

Explain: a branch is your own copy of the code to experiment in; `main` is untouched until a pull request is merged.

## 5. Plan the work

Find the files the task will likely touch (look in `src/app`, `src/components`, `src/lib`, `supabase/migrations`)
and list them with one line each on what will change. If the task changes the database, say so and suggest `/db-change`.

## 6. Wrap up

Finish with a short checklist of what comes next:

1. Make the changes in small commits (`type: short summary`, e.g. `feat: add profile page`).
2. Run `/check` before opening a pull request.
3. Open the PR with `Closes #<issue>` in the description so the Issue closes when it merges.
4. Keep the PR under about 300 changed lines.
