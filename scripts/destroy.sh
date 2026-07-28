#!/usr/bin/env bash
set -euo pipefail

echo "🗑 Borrando centinela-group..."
az group delete -n centinela-group --yes
echo "✅ Borrado. Recrear: az group create -n centinela-group -l eastus && ./scripts/deploy.sh"
