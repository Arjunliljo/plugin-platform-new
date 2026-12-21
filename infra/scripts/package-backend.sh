#!/usr/bin/env bash
# Puts what the server needs into api.zip: the built host, the contract and the plugins.
# Run it after `npm run build`. Beanstalk installs the dependencies itself.
set -euo pipefail

rm -rf api.zip .platform
echo 'web: npm start -w backend' > Procfile
# Beanstalk looks for its hooks in .platform/hooks. Ours gives the server swap space before that install.
mkdir .platform && cp -R infra/server-hooks .platform/hooks
zip --quiet --recurse-paths api.zip \
  Procfile .platform package.json package-lock.json \
  packages/contract plugins apps/frontend/package.json \
  apps/backend/package.json apps/backend/prisma.config.ts apps/backend/prisma apps/backend/dist \
  --exclude 'plugins/*/frontend/*'
rm -r Procfile .platform
