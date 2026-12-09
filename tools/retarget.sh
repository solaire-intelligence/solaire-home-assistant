#!/usr/bin/env bash
#
# retarget.sh — point an SI dashboard at a differently-named device
#
#   ./tools/retarget.sh <from-slug> <to-slug> <file> [file ...]
#
# Example: your gateway is still called "SI Gateway (6194e0)" in Home Assistant,
# so its entities are sensor.si_gateway_6194e0_* instead of sensor.si_gateway_*:
#
#   ./tools/retarget.sh si_gateway si_gateway_6194e0 dashboards/core/si-gateway-1phase.yaml
#
# Writes <file>.retargeted.yaml alongside the original. Paste that one into the
# Home Assistant raw configuration editor.
#
# Find your real slug in Developer Tools > States — filter on battery_soc,
# tank_level, pool_temperature or gate_state and read the entity ID.

set -euo pipefail

if [ "$#" -lt 3 ]; then
  echo "usage: $0 <from-slug> <to-slug> <file> [file ...]" >&2
  echo "example: $0 si_gateway si_gateway_6194e0 dashboards/core/si-gateway-1phase.yaml" >&2
  exit 1
fi

FROM="$1"; shift
TO="$1"; shift

if [ "$FROM" = "$TO" ]; then
  echo "from-slug and to-slug are the same — nothing to do" >&2
  exit 1
fi

for f in "$@"; do
  if [ ! -f "$f" ]; then
    echo "skipping: $f does not exist" >&2
    continue
  fi

  out="${f%.yaml}.retargeted.yaml"

  # Match the slug only where it follows a domain prefix, so a stray word in a
  # markdown card is never rewritten.
  sed -E "s/(^|[^A-Za-z0-9_])(sensor|binary_sensor|switch|number|select|button|light|text)\.${FROM}_/\1\2.${TO}_/g" \
    "$f" > "$out"

  before=$(grep -c "\.${FROM}_" "$f" || true)
  after=$(grep -c "\.${TO}_" "$out" || true)
  echo "$f -> $out  (${before} lines matched, ${after} lines now target ${TO})"
done

echo
echo "Done. Paste the .retargeted.yaml file into:"
echo "  your dashboard > pencil > 3 dots > Raw configuration editor"
