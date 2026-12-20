---
name: explain
description: Explain a file, folder, feature or concept in this codebase at a beginner computer science student's level - what it does, how data flows through it, and which concepts to learn next. Use when the user asks how something works or what some code does.
argument-hint: "[file path, feature, or concept]"
---

# Explain

The user is a beginner computer science student learning while building this app. Teach; don't lecture.

## What to explain

`$ARGUMENTS` can be a file (`src/app/login/LoginForm.tsx`), a feature ("how sign-in works"), or a concept
("what is RLS"). If nothing was given, ask what they'd like to understand. Read the relevant code before
explaining. Never explain from memory alone.

## How to structure it

1. **One-sentence summary.** What it does for a user of the app.
2. **The big picture.** Where it sits: browser (React components), server (Next.js server components, route
   handlers, server actions in `src/app/actions.ts`), database (Supabase Postgres with RLS), or hosting (Vercel).
   A small text diagram of the flow helps, for example:
   `LoginForm (browser) -> Supabase Auth -> email link -> /auth/callback (server) -> session cookie -> home page`
3. **Walk through the code.** Go section by section with short quoted snippets and line references
   (`file.tsx:24`). Explain *why* it's written that way, not just what each line does.
4. **Concepts to know.** 2-4 terms that appeared (e.g. "server component", "cookie", "RLS policy", "async/await"),
   each with a one-line definition.
5. **Try it yourself.** One small, safe experiment they could do to see it in action (add a `console.log`,
   change some text and watch the dev server, run one test).

## Style

- Plain words first, the technical term second ("the code waits for the answer, which is what `await` does").
- Short paragraphs. No walls of text.
- Point out anything in the code that is surprising, clever, or a common beginner trap.
- Don't change any files. This skill only explains.
