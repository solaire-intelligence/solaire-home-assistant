# Wiring SI Gateway into the Home Assistant Energy dashboard

The built-in Energy page wants lifetime-increasing kWh totals, and the gateway
publishes exactly those. Ten minutes of setup gives you the proper HA energy
distribution card, hourly bars, and cost tracking.

Go to **Settings → Dashboards → Energy**.

## Grid consumption

**Add consumption** →

| Field | Entity |
|---|---|
| Consumed energy | `sensor.si_gateway_inverter_total_grid_import` |

**Add return** →

| Field | Entity |
|---|---|
| Returned energy | `sensor.si_gateway_inverter_total_grid_export` |

For cost, pick **Use a static price** and enter the same figure you set in
`number.si_gateway_electricity_tariff` so the two agree.

## Solar panels

**Add solar production** →

| Field | Entity |
|---|---|
| Solar production energy | `sensor.si_gateway_inverter_total_pv_energy` |

## Home battery

**Add battery system** →

| Field | Entity |
|---|---|
| Energy going in to the battery | `sensor.si_gateway_inverter_total_battery_charge` |
| Energy coming out of the battery | `sensor.si_gateway_inverter_total_battery_discharge` |

## Individual devices

If you also run an SI Pool with the SDM120 meter fitted, its pump power is
metered and can be added as an individual device — but the Energy page needs kWh,
not W, so create a Riemann sum helper first:

**Settings → Devices & Services → Helpers → Create helper → Integral sensor**

| Field | Value |
|---|---|
| Name | `Pool pump energy` |
| Input sensor | `sensor.si_pool_pool_meter_power` |
| Integration method | Left Riemann sum |
| Precision | 3 |
| Metric prefix | k (kilo) |
| Time unit | Hours |

Then add `sensor.pool_pump_energy` under **Individual devices**.

## If the totals sit at zero

The `Total …` sensors are read straight off the inverter's own lifetime
registers, so they only move when the inverter counts. Two things to check:

- **Give it an hour.** The Energy dashboard aggregates on the hour boundary and
  shows nothing at all until the first one passes.
- **Check the entity is not `unknown`.** Developer Tools → States. If it is,
  see [troubleshooting.md](troubleshooting.md).

## A note on the daily sensors

The gateway also publishes `Day Grid Import`, `Day PV Energy` and friends. Do
**not** feed those to the Energy dashboard — it wants monotonically increasing
totals and the daily ones reset at midnight, which HA reads as a meter
replacement. Use them on the dashboards in this repo (where they are shown as
plain values) and give the Energy page the `Total …` versions.
