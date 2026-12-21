#!/usr/bin/env bash
# Step 3: uploads the React shell to S3 and tells CloudFront to forget the old one.
set -euo pipefail
# Stop here if a variable is missing.
: "${WebBucket:?}" "${DistributionId:?}"

# These file names contain a hash, so browsers may keep them for ever.
aws s3 sync apps/frontend/dist "s3://$WebBucket" --exclude index.html \
  --cache-control 'public,max-age=31536000,immutable' --only-show-errors
# index.html names the current files, so browsers must always ask for it.
aws s3 cp apps/frontend/dist/index.html "s3://$WebBucket/index.html" \
  --cache-control no-cache --only-show-errors
aws cloudfront create-invalidation --distribution-id "$DistributionId" --paths '/*' > /dev/null
