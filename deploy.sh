#!/bin/bash
# Script to build and deploy to remote servers.
# Execution: ./deploy.sh <app-hosts> <--skip-build>
# Execution: sh deploy.sh <app-hosts> <--skip-build>
# Application hosts are usually command line argument to this script.

#Arguments
HOSTS=$1 # By default first argument is for hosts

# Constants
BASE_HREF="VuSpace2"

SKIP_BUILD="--skip-build"


# Check arguments
if [[ $1 = $SKIP_BUILD ]]; then
  SKIP="yes" && HOSTS=$2
elif [[ $2 = $SKIP_BUILD ]]; then
  SKIP="yes" && HOSTS=$1
fi

if [[ "${HOSTS}" = "" ]]; then
  HOSTS="172.21.1.38" # Filled with default host for ltest3 (172.21.1.33=lstage)
else
  HOSTS=$(echo "$HOSTS" | tr ';' ',') # Repace delimeters
fi

echo "Remote servers: $HOSTS"

# Build angular app
if [[ $SKIP = "yes" ]]; then
  echo "Build skipped"
else
  sh build.sh $BASE_HREF
fi

# Send file to remote servers
IFS=',' read -ra ADDR <<<"$HOSTS"
for host in "${ADDR[@]}"; do
  if [[ $host =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo "Sending build to server: $host"
    rsync -av --delete www/browser/ vuspace@$host:/apps/$BASE_HREF
  else
    echo "Invalid server ip: $host"
  fi
done

#ident \"(#)GITINFO(#)\"
