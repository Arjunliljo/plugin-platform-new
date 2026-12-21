# Plugin platform

An admin application whose features are plugins. The host is a React shell and a NestJS API. A team adds a feature by adding a folder to `plugins/`, without changing host code.

Two plugins prove it:

- **Notes** lists and creates short notes.
- **Audit trail** records that a note was created and shows the last 20 events. Notes does not import it and does not know that it exists.

**Live demo:** not deployed yet. The address appears in the summary of the first deployment, see [Deploy to AWS](#deploy-to-aws).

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
