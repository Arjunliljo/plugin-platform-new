#!/usr/bin/env bash
# Puts what the server needs into api.zip: the built host, the contract and the plugins.
# Run it after `npm run build`. Beanstalk installs the dependencies itself.
# .platform holds the script that gives the server swap space before that install.
set -euo pipefail

rm -f api.zip
echo 'web: npm start -w backend' > Procfile
zip --quiet --recurse-paths api.zip \
  Procfile .platform package.json package-lock.json \
  contract plugins frontend/package.json \
  backend/package.json backend/prisma.config.ts backend/prisma backend/dist \
  --exclude 'plugins/*/frontend/*'
rm Procfile
