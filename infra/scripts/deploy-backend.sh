#!/usr/bin/env bash
# Step 2: uploads api.zip and starts it on Elastic Beanstalk.
set -euo pipefail
# Stop here if a variable is missing.
: "${STACK:?}" "${GITHUB_SHA:?}" "${GITHUB_RUN_ATTEMPT:?}" "${ApiApplication:?}" "${ApiEnvironment:?}"

label="${GITHUB_SHA::12}-$GITHUB_RUN_ATTEMPT"
bash infra/scripts/package-backend.sh

# The certificates of Amazon RDS. NODE_EXTRA_CA_CERTS in stack.yml points to this file.
curl --fail --silent --show-error --output rds-ca.pem \
  https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem
zip --quiet api.zip rds-ca.pem

bucket=$(aws elasticbeanstalk create-storage-location --query S3Bucket --output text)
aws s3 cp api.zip "s3://$bucket/$STACK/$label.zip" --only-show-errors
aws elasticbeanstalk create-application-version --application-name "$ApiApplication" \
  --version-label "$label" --source-bundle "S3Bucket=$bucket,S3Key=$STACK/$label.zip" > /dev/null

aws elasticbeanstalk wait environment-updated --environment-names "$ApiEnvironment"
aws elasticbeanstalk update-environment --environment-name "$ApiEnvironment" \
  --version-label "$label" > /dev/null
aws elasticbeanstalk wait environment-updated --environment-names "$ApiEnvironment"

# Beanstalk goes back to the old version when the new one does not start. That is a failure too.
running=$(aws elasticbeanstalk describe-environments --environment-names "$ApiEnvironment" \
  --query 'Environments[0].VersionLabel' --output text)
if [ "$running" != "$label" ]; then
  echo "::error::Beanstalk runs $running instead of $label"
  aws elasticbeanstalk describe-events --environment-name "$ApiEnvironment" --max-items 15 \
    --query 'Events[].Message' --output text
  exit 1
fi
