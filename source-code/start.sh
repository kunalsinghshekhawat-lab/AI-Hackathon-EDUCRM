#!/bin/sh
cd "$(dirname "$0")" && LOG=off exec node --disable-warning=ExperimentalWarning dist/server.mjs --demo
