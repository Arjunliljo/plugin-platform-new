# 1. How the shell loads plugin pages

Status: accepted

## Context

The shell must show pages it does not know. A disabled plugin must not render, and a broken one must not break the shell.

## Options

| Option                              | For                                                   | Against                                                           |
| ----------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------- |
| **A. Dynamic import at build time** | Normal React and Vite, one copy of React, type checks | A new plugin needs a new build of the shell                       |
| **B. Module Federation**            | Each team deploys its own UI                          | Shared versions at runtime, more setup, errors are harder to find |
| **C. Iframe**                       | Real isolation of code and styles                     | Messages for every call, a React copy per frame, sizes and focus  |

## Decision

Option A. `import.meta.glob('plugins/*/frontend/index.tsx')` makes Vite find all plugins and build a separate file for each. The registry on the server decides which one is used. The file is downloaded when a person opens the page.

An error boundary around each page isolates crashes, and CSS modules isolate styles.

## What we give up

- Teams cannot deploy a plugin page without building the shell again. No host code changes, but the pipeline runs.
- No protection from a plugin that wants to do harm. It runs in the same page.

## When to change it

Option B when teams need their own release days. Option C when plugins come from outside the company. Only `get-plugin-page.ts` and `get-plugin-icon.ts` have to change.
