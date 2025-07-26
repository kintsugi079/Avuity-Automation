#!/bin/bash
# Script to build for production

#Arguments
BASE_HREF=$1 # By default first argument is for aplicaiton base href

echo "Build started"

# Resolve dependencies
npm install --legacy-peer-deps

echo "Dependencies installed"


# Build app
MSYS2_ARG_CONV_EXCL=--base-href= npx --no-install ionic build --configuration=production -- --base-href="/$BASE_HREF/"

echo "Build completed"

#ident \"(#)GITINFO(#)\"
