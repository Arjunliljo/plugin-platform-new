# Plugin platform

An admin application whose features are plugins. The host is a React shell and a NestJS API. A team adds a feature by adding a folder to `plugins/`, without changing host code.

Two plugins prove it:

- **Notes** lists and creates short notes.
- **Audit trail** records that a note was created and shows the last 20 events. Notes does not import it and does not know that it exists.

**Live demo:** https://dat2g6fuxe65s.cloudfront.net

## Where to look first

The whole design rests on two ideas.

### 1. The contract

[`packages/contract/`](packages/contract/src) is the only code that the host and the plugins share: about 120 lines of types. A plugin imports nothing else from the host.

| File                                                             | What it defines                                                                                                  |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [`manifest.ts`](packages/contract/src/manifest.ts)               | The `manifest.json` of a plugin: id, version, entry files, permissions, events                                   |
| [`backend-plugin.ts`](packages/contract/src/backend-plugin.ts)   | What the backend of a plugin exports (routes, event handlers), and the context it gets (storage, events, logger) |
| [`frontend-plugin.ts`](packages/contract/src/frontend-plugin.ts) | What the page of a plugin receives: an `api` that calls its own routes                                           |
| [`host-api.ts`](packages/contract/src/host-api.ts)               | What the host answers: a plugin with its status, and the shape of an error                                       |
| [`plugin-error.ts`](packages/contract/src/plugin-error.ts)       | The error a plugin throws to refuse a request                                                                    |

A plugin that follows it: [`plugins/notes/`](plugins/notes), with its [`manifest.json`](plugins/notes/manifest.json), [`backend/index.ts`](plugins/notes/backend/index.ts) and [`frontend/index.tsx`](plugins/notes/frontend/index.tsx).

### 2. Installing a plugin

A plugin is a folder. The host saves each decision in PostgreSQL first, and then changes what runs in memory.

| Step      | Status after it | What the host does                                                                                              |
| --------- | --------------- | --------------------------------------------------------------------------------------------------------------- |
| Found     | `available`     | Reads `manifest.json` and lists the plugin. No code of the plugin runs.                                         |
| Install   | `disabled`      | Saves a row in `installed_plugins`. Still no code of the plugin runs.                                           |
| Enable    | `enabled`       | Loads the code, gives it a context and connects its event handlers. The plugin gets its menu entry and its API. |
| Disable   | `disabled`      | Disconnects the event handlers and drops the code.                                                              |
| Uninstall | `available`     | Deletes the row and the data of the plugin. Only a disabled plugin can be uninstalled.                          |

| Where                                                 | File                                                                                            |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| The four operations                                   | [`plugin-lifecycle.service.ts`](apps/backend/src/plugins/lifecycle/plugin-lifecycle.service.ts) |
| Their routes, such as `POST /api/plugins/:id/install` | [`plugins.controller.ts`](apps/backend/src/plugins/controllers/plugins.controller.ts)           |
| Loading and starting the code                         | [`plugin-activator.service.ts`](apps/backend/src/plugins/lifecycle/plugin-activator.service.ts) |
| The buttons                                           | [`manage-plugins/`](apps/frontend/src/pages/manage-plugins)                                     |

The [high-level design](docs/hld.md#lifecycle) has the state diagram, also for a plugin that fails to start.

## Try it

1. Open **Notes** and add a note.
2. Open **Audit trail**. The event is there.
3. Open **Manage plugins** and disable Audit trail. It leaves the menu, its API refuses calls, and it stops recording. Notes keeps working.
4. Reload the page or restart the server. Audit trail is still disabled.

## Run it locally

You need Node.js 24.12 or newer, and Docker or your own PostgreSQL.

```bash
npm install
cp apps/backend/.env.example apps/backend/.env
docker compose up -d     # or put the address of your own database into apps/backend/.env
npm run db:migrate
npm run db:seed          # installs both plugins and adds two notes
npm run dev              # http://localhost:5173
```

| Command                   | What it does                                                |
| ------------------------- | ----------------------------------------------------------- |
| `npm test`                | Tests the host with the real plugins. No database needed.   |
| `npm run lint`            | Also fails when a plugin imports the host or another plugin |
| `npm run typecheck`       | Checks the types of all parts                               |
| `npm run build`           | Builds the backend and the frontend                         |
| `npm run new-plugin <id>` | Creates a small working plugin in `plugins/<id>/`           |

## Folders

```
apps/
  backend/      NestJS host: registry, lifecycle, gateway, events, storage, health
  frontend/     React host: menu, plugin pages, Manage plugins
packages/
  contract/     What host and plugins agree on: manifest, context, errors
plugins/
  notes/        manifest.json, backend/, frontend/
  audit-trail/  manifest.json, backend/, frontend/
scripts/        Creates a new plugin from a template
infra/          AWS resources and deployment scripts
docs/           Design and decisions
```

## Documents

- [High-level design](docs/hld.md)
- [Low-level design](docs/lld.md)
- Decisions: [UI loading](docs/adr/0001-ui-loading.md), [backend extension](docs/adr/0002-backend-extension.md), [plugin data](docs/adr/0003-plugin-data.md), [AWS runtime](docs/adr/0004-aws-runtime.md)

## Add a plugin

With `npm run dev` running:

1. `npm run new-plugin my-tasks` creates `plugins/my-tasks/`, a small plugin that already works.
2. In the app, open **Manage plugins**, press **Add plugin**, then **Find my plugin**. The server looks for new folders, so no restart is needed.
3. Press **Install** and switch it on. It is in the menu.

Then make it yours:

| File                 | What it is                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| `manifest.json`      | Name, version, permissions, and the events it listens to. The `id` has to be the folder name.     |
| `backend/index.ts`   | Exports an object with `routes` and `eventHandlers`                                               |
| `frontend/index.tsx` | Exports a React component that receives `api`. Plain elements already have the look of the shell. |
| `frontend/icon.svg`  | Optional. The icon in the menu.                                                                   |

On AWS, push the folder. The pipeline builds and deploys it, and it appears in **Manage plugins**.

## Deploy to AWS

Each push runs install, lint, type check, test and build. A push to `main` also deploys, after this setup:

1. Let the repository deploy. This creates a role with short-lived tokens, so no AWS key is stored in GitHub.

   ```bash
   SUBJECT=$(gh api repos/OWNER/REPO --jq '"repo:\(.owner.login)@\(.owner.id)/\(.name)@\(.id):ref:refs/heads/main"')
   aws cloudformation deploy --stack-name plugin-platform-github --template-file infra/github-oidc.yml \
     --capabilities CAPABILITY_NAMED_IAM --parameter-overrides "GitHubSubject=$SUBJECT"
   aws cloudformation describe-stacks --stack-name plugin-platform-github --query 'Stacks[0].Outputs'
   ```

   Older repositories use the subject `repo:OWNER/REPO:ref:refs/heads/main`. If the account already trusts GitHub, add `CreateProvider=false`.

2. Save the settings in GitHub.

   ```bash
   gh variable set AWS_ROLE_ARN --body "<DeployRoleArn from step 1>"
   gh variable set AWS_REGION --body us-east-1
   openssl rand -hex 24 | gh secret set DB_PASSWORD
   ```

3. Push to `main`. The first run creates the database and the CDN, so it takes the longest.

### Cost, and how to stop it

The server (`t3.micro`), the database (`db.t4g.micro`) and a public IPv4 address are billed as long as they exist: about 25 USD a month, or less with free tier or credits. To stop all of it, run the workflow **Destroy the AWS demo** and type `destroy`. This also deletes the data.
