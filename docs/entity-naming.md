# Entity naming

**Most people never need this page.** A newly adopted SI device produces exactly
the entity IDs the dashboards expect. Read on only if something doesn't line up.

## What the dashboards expect

| Product | Slug | Example entity |
|---|---|---|
| SI Gateway | `si_gateway` | `sensor.si_gateway_inverter_battery_soc` |
| SI Water | `si_water` | `sensor.si_water_tank_level` |
| SI Pool | `si_pool` | `sensor.si_pool_pool_temperature` |
| SI Access | `si_access` | `sensor.si_access_gate_state` |

Home Assistant builds an entity ID from the **device name** plus the **entity
name**. SI firmware reports the device as plainly `SI Gateway`, `SI Water`,
`SI Pool` or `SI Access`, so every install lands on the same IDs.

## Finding your actual slug

**Developer Tools → States**, then filter on:

| Product | Filter for |
|---|---|
| Gateway | `battery_soc` |
| Water | `tank_level` |
| Pool | `pool_temperature` |
| Gate | `gate_state` |

Whatever sits between the domain and the entity name is your slug.

## When it won't match

### Two of the same product

Home Assistant can't give two devices the same entity ID, so the second one gets
a `_2` suffix — or a different name if you renamed it at adoption.

Name them distinctly when you adopt (`SI Pool` and `SI Koi Pond`), then retarget
a copy of the dashboard for the second:

```bash
./tools/retarget.sh si_pool si_koi_pond dashboards/pro/si-pool.yaml
```

That writes `si-pool.retargeted.yaml` next to the original. Paste that one.

Both dashboards can live in one file — paste the second file's `views:` entries
under the first file's `views:` list.

### A device adopted under older firmware

Firmware before August 2026 reported the device name with the client ID appended
— `SI Gateway (6194e0)` — which produced `sensor.si_gateway_6194e0_…`.

**Home Assistant stamps an entity ID at first adoption and never changes it**, so
re-flashing newer firmware will *not* rename existing entities. Two ways out:

**Re-adopt (clean).** Delete the device from the ESPHome integration and add it
back. Every entity ID regenerates off the current name. You lose recorder history
for that device.

**Retarget (non-destructive).** Point the dashboard at what you have:

```bash
./tools/retarget.sh si_gateway si_gateway_6194e0 dashboards/pro/si-gateway-1phase.yaml
```

### Mixed prefixes on one device

A long-lived device can end up with entities from several eras — some
`si_gateway_1_…`, some `si_gateway_6194e0_…` — because each entity was stamped
when it first appeared, under whatever the device was called that day.

Dump the truth with **Developer Tools → Template**:

```jinja
{{ device_entities(device_id('SI Gateway')) | join('\n') }}
```

Then either re-adopt the device to collapse it back to one prefix, or run
`retarget.sh` twice with different prefixes for different groups of entities.

### Multi-site

Running two properties in one Home Assistant? Name by site at adoption —
`SI Gateway Home`, `SI Gateway Cottage` — which gives `si_gateway_home_…` and
`si_gateway_cottage_…`. Far easier to read than two hex codes.
