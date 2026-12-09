# SI cards

Custom Lovelace cards that bring the SI app's look into Home Assistant. They live in
one file, [`cards/si-heat-cards.js`](../cards/si-heat-cards.js), with no
dependencies: no HACS, no Mushroom, no card-mod.

| Card | What it draws |
|---|---|
| `custom:si-energy-card` | Solar, house, battery and grid tiles plus the live SI Surplus Scale (ECM) score and tier |
| `custom:si-flow-card` | Animated energy flow between PV, battery, grid and house |
| `custom:si-loads-card` | The loads that are running, ranked by live watts, with the base load left over |
| `custom:si-heatpump-card` | A pool heat pump on its SI Heat Pump board, shown as a live schematic |
| `custom:si-water-card` | Tank level, volume, inflow and outflow, and the borehole pump |
| `custom:si-panel-card` | Any load: a header, alerts with reset buttons, and rows of controls |
| `custom:si-climate-card` | An aircon: setpoint, mode, fan and swing |
| `custom:si-lights-card` | Lights grouped by room, with all-on and all-off |
| `custom:si-geyser-card` | A solar geyser with a heat pump (SI Geyser, not shipping yet) |

## Install

**Option 1: load it from our server.** It stays up to date on its own.

Settings > Dashboards > ⋮ > Resources > Add resource

```
URL   https://portal.solaire-intelligence.co.za/ha/si-heat-cards.js
Type  JavaScript module
```

**Option 2: host it yourself.** Copy `cards/si-heat-cards.js` into `/config/www/`
and add `/local/si-heat-cards.js` as the resource instead.

Then create a new dashboard, open its raw configuration editor and paste in
[`dashboards/si-cards/si-home.yaml`](../dashboards/si-cards/si-home.yaml).

## Entity IDs

The dashboard is written for the stock device names `si_gateway`, `si_pool`,
`si_water` and `si_heat_pump`. If yours carry a suffix, retarget it first:

```bash
./tools/retarget.sh si_gateway si_gateway_abc123 dashboards/si-cards/si-home.yaml
```

The card that takes a whole device (`si-heatpump-card`) uses `device:` and the
ESPHome prefix, for example `device: si_heat_pump`. Every other card takes entity
IDs. If an entity is missing, its field shows "—" and the rest of the card works.

## Using the cards on your own loads

`si-panel-card` and `si-loads-card` work with any entity, not just SI ones:

```yaml
type: custom:si-panel-card
name: Borehole
icon: mdi:water-pump
color: '#3b82f6'
state: switch.borehole_pump
power: sensor.borehole_pump_power
running_above: 200
on_text: Pumping
off_text: 'Off'
groups:
  - rows:
      - entity: switch.borehole_pump
        name: Pump
      - entity: sensor.borehole_pump_energy_today
        name: Energy today
        decimals: 2
```

```yaml
type: custom:si-climate-card
entity: climate.bedroom_aircon
name: Bedroom
```
