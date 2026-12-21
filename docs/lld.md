# Low-level design

## 1. Folders of the backend

Each folder in `apps/backend/src/plugins/` answers one question.

| Folder          | Question                                       | Main file                                               |
| --------------- | ---------------------------------------------- | ------------------------------------------------------- |
| `loader/`       | Which plugins are on the disk? Are they valid? | `plugin-loader.service.ts`                              |
| `registry/`     | Which plugins exist, and in what state?        | `plugin-registry.service.ts`                            |
| `lifecycle/`    | What happens on install, enable, disable?      | `plugin-lifecycle.service.ts`                           |
| `gateway/`      | Which plugin and route handles this request?   | `plugin-gateway.service.ts`                             |
| `context/`      | What may a plugin use?                         | `plugin-context.service.ts`                             |
| `isolation/`    | What happens when plugin code fails?           | `run-safely.ts`                                         |
| `repositories/` | How is it stored?                              | ports, with adapters in `prisma/`                       |
| `controllers/`  | Which URLs exist?                              | `plugins.controller.ts`, `plugin-gateway.controller.ts` |

## 2. Contract

### Manifest

```json
{
  "manifestVersion": 1,
  "id": "audit-trail",
  "name": "Audit trail",
  "description": "Records when a note is created and shows the last 20 events.",
  "version": "1.0.0",
  "backendEntry": "backend/index.ts",
  "frontendEntry": "frontend/index.tsx",
  "permissions": ["storage:read", "storage:write"],
  "subscribedEvents": ["note.created"]
}
```

`manifest.schema.ts` checks it with zod. The `id` has to be the folder name. A manifest that is not valid is logged and skipped, and the other plugins still load.

### Backend plugin

```ts
const auditTrail: BackendPlugin = {
  routes: [{ method: 'GET', path: '/entries', handler: listAuditEntries }],
  eventHandlers: { 'note.created': recordNoteCreated },
};
```

Each handler receives the request or the event, and the context:

| Context                             | Permission       |
| ----------------------------------- | ---------------- |
| `storage.insert(collection, data)`  | `storage:write`  |
| `storage.list(collection, limit)`   | `storage:read`   |
| `events.publish(name, payload)`     | `events:publish` |
| `logger.info(text)`, `.error(text)` | none             |

Receiving an event needs an entry in `subscribedEvents`.

### Frontend plugin

The default export is a React component with one prop, `api`. `api.get('/notes')` calls `/api/ext/notes/notes`.

The shell shows the name and the description of the plugin above its page, so the page itself has no title. It also styles plain elements such as `button`, `input`, `ul` and `table` in `global.css`, so a page needs no CSS to fit in. For more, a plugin uses its own CSS module with the variables of `tokens.css`, such as `var(--border)`, `var(--accent)` and `var(--enter)` for a new row. Dark mode changes only these variables.

A plugin may add `frontend/icon.svg`. The shell finds it with `import.meta.glob` and uses it as a mask, so it takes the color of the text around it. Without the file, the shell shows the first letter of the name.

### What a plugin must not import

- host code, or another plugin
- NestJS, Prisma, Express, `react-dom`, `react-router`, or the icon and toast packages of the shell
- Node.js modules, `process`, `fetch`, `localStorage`

Allowed are `@platform/contract`, `react` and its own files. `npm run lint` checks this in CI.

## 3. API

| Method and path                    | Purpose                                   | Success                      |
| ---------------------------------- | ----------------------------------------- | ---------------------------- |
| `GET /api/plugins`                 | All plugins: manifest, status, last error | 200, list                    |
| `POST /api/plugins/scan`           | Look for folders that were added          | 200, list of the new plugins |
| `POST /api/plugins/:id/install`    | Install                                   | 200, plugin                  |
| `POST /api/plugins/:id/enable`     | Enable, or try again after a failure      | 200, plugin                  |
| `POST /api/plugins/:id/disable`    | Disable                                   | 200, plugin                  |
| `DELETE /api/plugins/:id`          | Uninstall and delete its data             | 200, plugin                  |
| `ANY /api/ext/:pluginId/*`         | Call a route of a plugin                  | 200, or 201 for `POST`       |
| `GET /api/health`                  | Health                                    | 200, or 503 without database |
| `GET /api/ext/notes/notes`         | The latest 50 notes                       | 200, list                    |
| `POST /api/ext/notes/notes`        | Create a note: `{ "text": "..." }`        | 201, note                    |
| `GET /api/ext/audit-trail/entries` | The last 20 events                        | 200, list                    |

`enable` answers 200 even when the plugin could not start. The answer then has `"status": "failed"` and a `lastError`, because the decision was saved and the host is fine.

### Errors

Every error has the same shape:

```json
{ "error": { "code": "PLUGIN_NOT_ENABLED", "message": "The plugin \"notes\" is not enabled" } }
```

| Status | Codes                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------- |
| 400    | `BAD_REQUEST`, and codes of a plugin such as `NOTE_EMPTY`, `NOTE_TOO_LONG`                      |
| 403    | `PERMISSION_DENIED`                                                                             |
| 404    | `NOT_FOUND`, `PLUGIN_NOT_FOUND`, `ROUTE_NOT_FOUND`                                              |
| 409    | `PLUGIN_NOT_ENABLED`, `PLUGIN_NOT_INSTALLED`, `PLUGIN_ALREADY_INSTALLED`, `PLUGIN_NOT_DISABLED` |
| 500    | `PLUGIN_FAILED`, `INTERNAL_ERROR`                                                               |

A plugin refuses a request with `throw new PluginError(400, 'NOTE_EMPTY', 'Write something first')`. Any other error becomes `PLUGIN_FAILED`, and its details stay out of this answer. They are in the log and in `lastError`.

## 4. Data

| Table               | Columns                                                       |
| ------------------- | ------------------------------------------------------------- |
| `installed_plugins` | `id`, `version`, `enabled`, `installed_at`, `updated_at`      |
| `plugin_records`    | `id`, `plugin_id`, `collection`, `data` (jsonb), `created_at` |

`plugin_records.plugin_id` points to `installed_plugins` with `ON DELETE CASCADE`, so uninstalling removes the data. The index on `(plugin_id, collection, created_at)` serves the only query there is: the newest records of one collection.

## 5. Sequences

### From Notes to Audit trail

```mermaid
sequenceDiagram
  participant UI as Notes page
  participant G as Gateway
  participant N as Notes backend
  participant C as Context
  participant B as Event bus
  participant A as Audit trail backend
  UI->>G: POST /api/ext/notes/notes
  G->>G: Is Notes enabled? Is there a route?
  G->>N: createNote(request, context)
  N->>C: storage.insert("notes", note)
  C->>C: check storage:write, add plugin id
  N->>C: events.publish("note.created")
  C->>C: check events:publish, add source
  C->>B: publish
  B->>A: recordNoteCreated(event, context)
  A->>A: storage.insert("entries", entry)
  B-->>N: done, even if Audit trail failed
  N-->>UI: 201 note
```

The bus waits for the listeners, but for 1 second at most. So the event is normally recorded when the request is answered, which is easy to understand and to test. The price: a slow listener makes the publisher up to 1 second slower. After that second the publisher gets its answer and the listener goes on. The second has to be much shorter than the 5 seconds that a plugin has for a request. Otherwise a listener that hangs would make the publisher fail.

### Enable a plugin

1. `PluginsController.enable` calls `PluginLifecycleService.enable`.
2. The service saves `enabled = true` in PostgreSQL.
3. `PluginActivatorService.activate` reads the manifest again, checks its version and imports `backendEntry`.
4. It removes old subscriptions, creates the context and subscribes the event handlers.
5. The status becomes `enabled`. If step 3 fails, it becomes `failed` and the host goes on.

The database is written first. If the server stops after step 2, the next start finishes the work.

**Two changes at once.** `runInOrder` lets only one change per plugin run at a time. If somebody disables a plugin that is still loading, the disable waits until the enable is done. So the database and the memory always end in the same state.

**Try again after a failure.** Node remembers every file it has loaded, also one that crashed. After a failed start, `importPlugin` adds a new number to the address (`?attempt=1`), also for the files that the plugin imports, so Node reads them again. A fixed plugin starts without a restart of the server.

### Start of the server

1. `PluginStartupService` reads all manifests and registers them as `available`.
2. It reads `installed_plugins` and marks those plugins as `disabled`.
3. If the version changed, it saves the new one. After a major change, the plugin stays disabled.
4. It activates the plugins that were enabled.

`POST /api/plugins/scan` runs the same steps again, but only for folders that are not in the registry yet. This is the **Find my plugin** button. Running plugins are not touched.

For the page of a new plugin, the dev server of Vite watches `plugins/`. In production, the page has to be in the build, so a new plugin comes with a deployment.

## 6. Non-functional mechanisms

**Failure isolation, server.** `runSafely(plugin, task, work)` is the only way into plugin code: for loading it, for routes and for events. It uses `try/catch` and a 5 second timeout, and writes the error to the log and to `lastError`. The event bus uses `Promise.allSettled`, so one failing listener does not stop the next.

`runSafely` cannot see an error that comes after the call has ended, for example from a `setTimeout` or a forgotten `await`. `catchLateErrors()` logs these, so they do not stop the process. A server that cannot start still has to stop, so `main.ts` ends the process in that case.

**Failure isolation, UI.** `PluginErrorBoundary` is around each plugin page. It shows a message and "Try again", which reloads the page. The menu and the other pages are outside of it. An error boundary does not catch errors in event handlers or requests. The plugins show those themselves, and they cannot break the shell.

**Permission check.** `checkPermission(manifest, permission)` runs inside each context function before it does anything. It throws `PERMISSION_DENIED`.

**Compatibility.** `manifestVersion` is the version of the contract. `checkManifestVersion` compares it with the one version the host supports. `version` is the version of the plugin. `isMajorUpdate` compares it with the installed one at each start.

**Logging.** `logRequest` writes the method, path, status and duration. `context.logger` writes lines marked `Plugin:<id>`.

**Health.** The status is `ok`, `degraded` (a plugin failed, still 200) or `down` (no database, 503). A failed plugin does not give 503, because AWS would then restart a server that works.

**Config and secrets.** `getEnv()` reads `DATABASE_URL`, `PORT` and `PLUGINS_DIR`. Without `DATABASE_URL` the server stops with a clear message. The other two have defaults. The repository only contains `.env.example`.

## 7. Tests

| File                           | Proves                                                                                                                                                                                                                       |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `plugin-registry.test.ts`      | Finding plugins, also while the server runs, enable, disable, both at once, restart, major update, uninstall                                                                                                                 |
| `notes-to-audit-trail.test.ts` | The event arrives, the limit of 20, nothing is recorded while disabled                                                                                                                                                       |
| `failure-isolation.test.ts`    | A crash, a timeout, a failing listener, a listener that hangs, an error after the call has ended, a missing permission, separated data, a wrong version, a broken manifest, a start after the code or the manifest was fixed |
| `error-response.test.ts`       | The error format, and that unknown errors hide their details                                                                                                                                                                 |

They use the real host and the real plugins with repositories in memory. CI also starts the built server with a real PostgreSQL. The UI has no automated tests yet.
