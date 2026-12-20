#!/usr/bin/env bash
# Step 1: creates or updates everything in stack.yml, and passes its outputs on to the next steps.
set -euo pipefail
# Stop here if a variable is missing.
: "${STACK:?}" "${AWS_REGION:?}" "${DB_PASSWORD:?}" "${GITHUB_ENV:?}"

# The newest Beanstalk platform with Node.js 24, for example "6.6.2".
platform_version=$(aws elasticbeanstalk list-available-solution-stacks \
  --query 'SolutionStacks' --output text \
  | tr '\t' '\n' \
  | sed -n 's/^64bit Amazon Linux 2023 v\([0-9.]*\) running Node.js 24$/\1/p' \
  | sort -V | tail -n 1)
platform="arn:aws:elasticbeanstalk:$AWS_REGION::platform/Node.js 24 running on 64bit Amazon Linux 2023/$platform_version"

aws cloudformation deploy \
  --stack-name "$STACK" \
  --template-file infra/stack.yml \
  --capabilities CAPABILITY_IAM \
  --no-fail-on-empty-changeset \
  --parameter-overrides "PlatformArn=$platform" "DbPassword=$DB_PASSWORD"

# SiteUrl, WebBucket, DistributionId, ApiApplication and ApiEnvironment become variables.
aws cloudformation describe-stacks --stack-name "$STACK" \
  --query 'Stacks[0].Outputs[].[OutputKey,OutputValue]' --output text \
  | while read -r name value; do echo "$name=$value" >> "$GITHUB_ENV"; done
