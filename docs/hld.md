# High-level design

## 1. Goal

The core application stays stable. Teams add features as plugins and do not change host code. A plugin can be switched on and off, and a plugin that fails does not take anything else down.

## 2. Overview

```mermaid
flowchart LR
  subgraph Browser
    Shell[React shell] --> Frame[PluginFrame]
    Frame --> NotesUI[Notes page]
    Frame --> AuditUI[Audit trail page]
  end
  subgraph Server[NestJS host]
    Manage[Plugins controller] --> Lifecycle
    Gateway[Gateway controller] --> Registry
    Lifecycle --> Registry
    Registry --> NotesAPI[Notes backend]
    Registry --> AuditAPI[Audit trail backend]
    NotesAPI -- note.created --> Bus[Event bus]
    Bus --> AuditAPI
  end
  Shell -- /api/plugins --> Manage
  Frame -- /api/ext/... --> Gateway
  Server --> DB[(PostgreSQL)]
```

The host and the plugins both depend on `packages/contract/`. They never depend on each other.

## 3. Actors

| Actor            | What they do                                         |
| ---------------- | ---------------------------------------------------- |
| User             | Works with the pages of the enabled plugins          |
| Administrator    | Installs, enables, disables and uninstalls plugins   |
| Plugin developer | Adds a folder to `plugins/` and follows the contract |

## 4. Functional design

### Main flows

| Flow               | What happens                                                                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Register           | When the server starts, or when an administrator asks for it, it reads each `plugins/*/manifest.json` and puts it into the registry. No plugin code runs. |
| Enable             | The decision is saved in PostgreSQL. Then the host loads the plugin's code, gives it a context and connects its event handlers.                           |
| Disable            | The decision is saved. Then the host disconnects the event handlers and drops the code. The menu entry disappears.                                        |
| Render UI          | The shell gets the list of plugins from the server, builds the menu from it, and downloads a page when a person opens it.                                 |
| Handle an API call | One controller receives everything below `/api/ext/<plugin id>/`. It looks up the plugin and the route, and calls the handler.                            |
| Publish an event   | A plugin calls `context.events.publish(name, payload)`. The host adds who sent it.                                                                        |
| Consume an event   | The host calls the handler of each enabled plugin that lists the event in its manifest.                                                                   |

### Lifecycle

```mermaid
stateDiagram-v2
  [*] --> available: folder found
  available --> disabled: install
  disabled --> enabled: enable (activate)
  enabled --> disabled: disable (deactivate)
  enabled --> failed: could not start
  disabled --> failed: could not start
  failed --> enabled: try again
  failed --> disabled: disable
  disabled --> available: uninstall (deletes its data)
```

PostgreSQL holds what the administrator decided. Memory holds what is really running. `failed` means that the two differ. After a restart, the host starts every plugin that was enabled.

### Plugin manifest

Each plugin has a `manifest.json`. The host reads it before it runs any code of the plugin.

| Field                           | What the host does with it                                  |
| ------------------------------- | ----------------------------------------------------------- |
| `manifestVersion`               | Checks that the plugin was made for this contract           |
| `id`, `name`, `description`     | Finds the plugin and shows it. The `id` is the folder name. |
| `version`                       | Notices an update of the plugin                             |
| `backendEntry`, `frontendEntry` | Knows which files to load                                   |
| `permissions`                   | Checks them before each use of storage or events            |
| `subscribedEvents`              | Delivers only these events                                  |

### API

| Path                     | Purpose                                                 |
| ------------------------ | ------------------------------------------------------- |
| `/api/plugins`           | List, find, install, enable, disable, uninstall plugins |
| `/api/ext/<plugin id>/*` | The routes of the plugins                               |
| `/api/health`            | State of the server, the database and each plugin       |

Every error has the same shape, also when a plugin crashed: `{ "error": { "code": "...", "message": "..." } }`. All routes and codes are in the [low-level design](lld.md#3-api).

### From Notes to Audit trail

1. The Notes page sends the new note to `/api/ext/notes/notes`.
2. The Notes backend saves the note and publishes `note.created`.
3. The event bus calls Audit trail, because its manifest lists this event.
4. Audit trail saves an entry. If it fails, the note is still saved and the person gets a normal answer.

The [low-level design](lld.md#5-sequences) has the full sequence.

### Module boundaries

A plugin may import `@platform/contract`, `react` and its own files. It must not import host code, another plugin, or the technology of the host, such as NestJS and Prisma. The host does not import a plugin by name. A lint rule checks the plugins in CI.

### Patterns

| Pattern            | Where                                                | Why                                                               |
| ------------------ | ---------------------------------------------------- | ----------------------------------------------------------------- |
| Registry           | `PluginRegistryService`                              | One place knows which plugins exist. The host names none of them. |
| Observer           | `EventBusService`                                    | Audit trail reacts to Notes, and neither knows the other.         |
| Facade             | `PluginContext` on the server, `PluginApi` in the UI | A plugin sees a small, safe object and not the whole host.        |
| Ports and adapters | `repositories/`                                      | The services do not know Prisma. The tests use a second adapter.  |

**Open/Closed:** a new feature is a new folder. The host is open for extension through the contract and closed for modification.

**Dependency Inversion:** host and plugins depend on the interfaces in `packages/contract/`. Inside the host, services depend on abstract repositories, and only `plugins.module.ts` connects them to Prisma.

## 5. Non-functional design

| Topic              | Mechanism                                                                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Failure isolation  | Server: all plugin code runs through `runSafely`, which catches errors and stops waiting after 5 seconds. A publisher waits 1 second for its listeners. Errors after the end of a call are logged and do not stop the server. UI: one error boundary per plugin. |
| Style isolation    | Each plugin uses CSS modules, so class names are unique. The shell styles plain elements and shares its colors as CSS variables, so plugins match it.                                                                                                            |
| Data isolation     | The host adds the plugin id to each read and write. A plugin cannot name another plugin's data.                                                                                                                                                                  |
| Permissions        | The manifest lists them, the administrator sees them before enabling, and the context checks them before each use.                                                                                                                                               |
| Compatibility      | An unknown `manifestVersion` is not started. A new major version of a plugin stays disabled until an administrator enables it again.                                                                                                                             |
| Logging            | One line for each request. Lines from a plugin carry its id.                                                                                                                                                                                                     |
| Health             | `GET /api/health` reports the database and the state and last error of each plugin.                                                                                                                                                                              |
| Config and secrets | Environment variables only. `.env` is ignored by git. On AWS, the database password comes from a GitHub secret.                                                                                                                                                  |

## 6. Deployment

```mermaid
flowchart LR
  User --> CF[CloudFront, HTTPS]
  CF -- everything else --> S3[S3: React shell]
  CF -- /api/* --> EB[Elastic Beanstalk: one NestJS server]
  EB --> RDS[(RDS PostgreSQL)]
  GH[GitHub Actions] -- short-lived token --> AWS[Deploys to AWS]
```

The browser sees one address, so no CORS is needed. See [ADR 4](adr/0004-aws-runtime.md).

## 7. Limits of this demo

- **One server.** Plugin state and events are in memory. A second server would not hear that a plugin was disabled.
- **No login.** Everybody who can open the site is an administrator. There is one tenant.
- **Plugins are trusted code.** Permissions and lint rules prevent mistakes, not attacks. A plugin runs in the same process.
- **An endless loop in a plugin stops the server.** The timeout only helps while code waits, because JavaScript has one thread.
- **The server goes on after an error that nobody caught.** It is in the log, but not in the state of a plugin, because the host cannot know which plugin it came from. In production, a restart after such an error would be safer.
- **Events can be lost.** If the server stops between saving the note and recording the event, the event is missing. There is no retry.
- **In production, a new or changed plugin needs a new build and a restart.** Only `npm run dev` finds a new one while it runs.

## 8. Future work

- Login and roles
- Several servers: a shared event bus, and a signal when a plugin changes
- Outbox table, so that no event is lost
- Out of scope in the brief: marketplace, billing, real sandboxing of plugins, multi-region, a full design system
