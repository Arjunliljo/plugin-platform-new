# 3. Where plugins store data

Status: accepted

## Context

Notes and Audit trail both need to store something. A new plugin must not change host code, and the Prisma schema is host code.

## Options

| Option                                      | For                             | Against                                                       |
| ------------------------------------------- | ------------------------------- | ------------------------------------------------------------- |
| **A. A Prisma model for each plugin**       | Types, joins, own indexes       | Each new plugin changes the schema and migrations of the host |
| **B. One table with a JSON column for all** | A new plugin needs no migration | No joins, no checks by the database                           |
| **C. A database schema for each plugin**    | Strong separation, own tables   | Each plugin brings migrations, and the host has to run them   |

## Decision

Option B. `plugin_records` has `plugin_id`, `collection` and `data`. Plugins use `context.storage`, and the host always adds the plugin id.

- Uninstalling deletes the data with one cascading foreign key.
- The storage is behind a port, so a different database needs one new adapter.

## What we give up

- The database does not check the content of `data`. The plugin has to.
- Only simple queries: insert, and list the newest.

## When to change it

Option C for a plugin with many records or real queries. It would be a second capability next to `storage`.
