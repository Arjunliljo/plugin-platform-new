#!/bin/bash
# Elastic Beanstalk runs this on the server before each `npm install`.
# A t3.micro has 1 GB of memory. `npm install` next to the running app needs more,
# and without swap the whole server hangs. The file is created once and then reused.
set -euo pipefail

if [ ! -f /var/swapfile ]; then
  dd if=/dev/zero of=/var/swapfile bs=1M count=1024 status=none
  chmod 600 /var/swapfile
  mkswap /var/swapfile > /dev/null
fi
swapon --show | grep -q /var/swapfile || swapon /var/swapfile
