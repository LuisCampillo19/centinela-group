#!/usr/bin/env bash
set -euo pipefail

RG="centinela-group"

echo "🚀 Desplegando infraestructura..."
az deployment group create -g "$RG" -f infra/main.bicep -p infra/main.bicepparam
echo "✅ Infraestructura lista."
