# Entity naming

Every dashboard in this repo is written against a clean device slug:

| Product | Slug used in the YAML |
|---|---|
| SI Gateway | `si_gateway` |
| SI Water | `si_water` |
| SI Pool | `si_pool` |
| SI Gate | `si_gate` |

So a card refers to `sensor.si_gateway_inverter_battery_soc`.

## Why yours might be different

Home Assistant builds an entity ID out of the **device name** plus the **entity
name**. Out of the box an SI device is named after its client ID — something like
`SI Gateway (6194e0)` — so the entity comes through as:

```
sensor.si_gateway_6194e0_inverter_battery_soc
                  ^^^^^^
```

Two ways to fix that.

## Option A — rename the device (recommended)

Takes ten seconds and there is nothing to maintain afterwards.

1. **Settings → Devices & Services → ESPHome → your device**
2. **Pencil** icon → change the name to `SI Gateway`
3. When asked *"Do you also want to rename the entity IDs?"* → **Rename**

Every entity is renamed in place. History is preserved. Paste the dashboard
unmodified.

## Option B — retarget the dashboard

If you would rather leave the device name alone, rewrite the dashboard instead.

```bash
# usage: retarget.sh <from-slug> <to-slug> <file> [file ...]
./tools/retarget.sh si_gateway si_gateway_6194e0 dashboards/core/si-gateway-1phase.yaml
```

The script writes a `.retargeted.yaml` next to the original. Paste that one.

Or do it by hand — it is a plain find-and-replace of `si_gateway_` →
`si_gateway_6194e0_` in any text editor.

To find your actual slug: **Developer Tools → States**, filter on `battery_soc`
(or `tank_level`, `pool_temperature`, `gate_state`) and read the entity ID.

## More than one of the same product

Say you have a pool controller and a koi pond controller, both SI Pool.

1. Name them `SI Pool` and `SI Koi Pond` in Home Assistant (renaming entity IDs
   each time)
2. Use `dashboards/*/si-pool.yaml` as-is for the first
3. Retarget a copy for the second:

```bash
./tools/retarget.sh si_pool si_koi_pond dashboards/pro/si-pool.yaml
```

Both dashboards can live as separate views in the same dashboard file — just
paste the second file's `views:` entries under the first file's `views:` list.

## Multi-site

If you run more than one property in one Home Assistant instance, prefix by site
rather than by client ID: `SI Gateway Home`, `SI Gateway Cottage`. That gives you
`si_gateway_home_…` and `si_gateway_cottage_…`, which reads far better in
Developer Tools than two six-character hex codes.
