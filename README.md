# Solaire Intelligence · Home Assistant dashboards

Drop-in Lovelace dashboards for [Solaire Intelligence](https://solaire-intelligence.co.za)
hardware — inverter gateway, water, pool and gate.

No add-on. No integration to install. No cloud account. SI devices run ESPHome
with the native API open, so Home Assistant discovers them on the network and
adds them with a single click. These dashboards are just the front end for what
is already there.

![SI Gateway dashboard](images/si-gateway-pro.png)

---

## The thing that makes these different

**The automations are not in Home Assistant. They are in the device.**

On most setups, the controller is a dumb relay and the intelligence lives in your
HA automations. Reboot HA, break an automation, lose the network — the geyser
stops behaving.

SI hardware is the other way round. The timer, the surplus staging, the dry-run
protection, the tank fill priority ladder, the two-gate open sequence — all of it
compiles into the ESP32 and runs there. Home Assistant is a **window and a remote
control**, not a dependency.

Which means:

- Pull the ethernet cable out of your HA box and the pool pump still runs its
  schedule, the tank still fills, the gate sequence still completes.
- Every setting you change from these dashboards is written to the device and
  stored in flash. It survives an HA restart, an HA reinstall, and you throwing
  HA away entirely.
- The device tells you *why* it did something. `sensor.si_pool_ecm_pump_reason`
  is a plain-English string written by the controller — not something you have to
  reverse-engineer out of an automation trace.

If you want to build HA automations on top, nothing stops you. The point is that
you do not have to.

### ECM — Energy Comfort Model

Your pool pump, geyser and underfloor heating know nothing about your solar
panels, your battery or your grid situation. They run on a timer and draw
whatever they need.

The usual fix is a central controller that watches the inverter and sends
commands — which works until the controller is offline, and then every device is
dumb again.

ECM is a shared energy language instead. **A single live number, 0 to 20**, that
says how much energy the property has to spare right now. SI Gateway reads the
inverter over RS485 and computes it from solar output, battery state of charge,
grid import/export and load demand. Every SI device reads that one number and
decides for itself.

| Score | Tier | Meaning |
|---|---|---|
| 0–3 | **Critical** | Battery low, heavy grid dependency, little or no solar. Protect the essentials. |
| 4–7 | **Cautious** | Energy constrained. Some solar, but the system is working hard. Hold off high-draw loads. |
| 8–11 | **Moderate** | Stable. Solar covering load, battery healthy. Selective loads can run. |
| 12–15 | **Comfortable** | Surplus available. The ideal window for pool pumps, heating and charging. |
| 16–20 | **Excellent** | Maximum surplus. Battery full, solar high, grid not needed. Run everything. |

You set a threshold per load — above this score, run; below it, stop. The device
handles hysteresis, minimum run times and its own safety logic from there. Give
the load you care about most the lowest threshold and they stage themselves in
priority order as the sun climbs.

**Devices poll, they don't subscribe.** The gateway exposes the score on a local
HTTP endpoint and each device asks for it on its own schedule — no broker in the
path, no message queue to fall behind, nothing to be offline. Most systems route
this through Home Assistant or a cloud service; ECM routes it through neither.
MQTT is there for the dashboard and for Home Assistant, but those are visibility
tools. Device intelligence does not depend on them, which is why the pool pump
keeps making good decisions with your hub switched off.

**And if the score goes quiet, nothing breaks.** Every device tracks when it last
got a reading. Past a staleness window you can set, it stops waiting and passes
through to its own logic — the pool pump falls back to its timer, the heater to
its thermostat — and says so in its reason line, word for word:

```
ecm unavailable — pass-through to timer
```

It fails **open to the schedule you set**, not off. A gateway reboot, a flat
battery on a bench, an RS485 cable pulled during maintenance — none of them leave
your pool green.

Full explainer, including a live demo you can try without any hardware:
**[solaire-intelligence.co.za/ecm](https://solaire-intelligence.co.za/ecm)**

---

## What is in here

| Product | Core (no HACS) | Pro (Mushroom + ApexCharts) |
|---|---|---|
| SI Gateway — single-phase inverter | [`core/si-gateway-1phase.yaml`](dashboards/core/si-gateway-1phase.yaml) | [`pro/si-gateway-1phase.yaml`](dashboards/pro/si-gateway-1phase.yaml) |
| SI Gateway — three-phase inverter | [`core/si-gateway-3phase.yaml`](dashboards/core/si-gateway-3phase.yaml) | [`pro/si-gateway-3phase.yaml`](dashboards/pro/si-gateway-3phase.yaml) |
| SI Gateway — two single-phase inverters in parallel | [`core/si-gateway-1phase-parallel.yaml`](dashboards/core/si-gateway-1phase-parallel.yaml) | [`pro/si-gateway-1phase-parallel.yaml`](dashboards/pro/si-gateway-1phase-parallel.yaml) |
| SI Water — tank & borehole | [`core/si-water.yaml`](dashboards/core/si-water.yaml) | [`pro/si-water.yaml`](dashboards/pro/si-water.yaml) |
| SI Pool — pump, heater, light | [`core/si-pool.yaml`](dashboards/core/si-pool.yaml) | [`pro/si-pool.yaml`](dashboards/pro/si-pool.yaml) |
| SI Access — single gate | [`core/si-access.yaml`](dashboards/core/si-access.yaml) | [`pro/si-access.yaml`](dashboards/pro/si-access.yaml) |
| SI Access — garage door | [`core/si-garage.yaml`](dashboards/core/si-garage.yaml) | [`pro/si-garage.yaml`](dashboards/pro/si-garage.yaml) |

**Core** uses nothing but built-in Home Assistant cards. Paste it in and it
works — no HACS, no downloads, no restart.

![SI Gateway, core cards only](images/si-gateway-core.png)

Same gateway, same data, nothing installed:

![SI Gateway core — history](images/si-gateway-core-history.png)

**Pro** uses [Mushroom](https://github.com/piitaya/lovelace-mushroom) and
[ApexCharts](https://github.com/RomRider/apexcharts-card), both one-click
installs from HACS. Same data, considerably better looking.

Start with Core. Move to Pro when you feel like it.

SI Access is one board doing one job — pulse the opener's own pushbutton input and
read a status contact back. Whether that is a driveway gate or a garage door is
a matter of what it is wired to, so the two files differ only in wording and
icons. Pick whichever reads right for the installation.

### SI cards — the SI app's look, inside Home Assistant

[`si-cards/si-home.yaml`](dashboards/si-cards/si-home.yaml) is a full dashboard —
Home, Inverter, Pool, Water and Statistics — drawn with our own Lovelace cards
([`cards/si-heat-cards.js`](cards/si-heat-cards.js)): the live energy card with the
SI Surplus Scale, the animated flow card, the pool heat pump schematic, the water
tank and a ranked "power users" list. One resource to add, nothing from HACS.
See [docs/si-cards.md](docs/si-cards.md).

There is also an [`examples/`](examples) folder for bespoke setups that are not
shipping products — currently a two-gate property linked over ESP-NOW.

### What they look like

**SI Gateway — inverter control.** Work mode, energy pattern, charge currents and
all six time-of-use slots, written straight to the inverter over Modbus.

![SI Gateway inverter view](images/si-gateway-inverter-pro.png)

**SI Pool.** The pump, the heat pump, the light — and the controller's own
plain-English reasoning for every decision it made.

![SI Pool dashboard](images/si-pool-pro.png)

**SI Water.** Tank level, borehole and municipal fill, draw events and daily
in/out.

![SI Water dashboard](images/si-water-pro.png)

Every set point lives on the device and is stored in flash:

![SI Water setup view](images/si-water-setup-pro.png)

---

## Install in about two minutes

1. **Adopt the device.** Settings → Devices & Services. Home Assistant will have
   found your SI device on its own — click **Configure**. No API key, no
   password, no add-on.

2. **Create a dashboard.** Settings → Dashboards → Add Dashboard → New dashboard
   from scratch. Open it, pencil icon, ⋮ → **Raw configuration editor**.

3. **Paste.** Copy the whole contents of the file you want from the table above,
   paste over everything in the editor, Save.

Done. Nothing to rename, nothing to edit — SI devices report themselves to Home
Assistant as plainly `SI Gateway`, `SI Water`, `SI Pool` and `SI Access`, so the
entity IDs match the files as shipped.

Full walkthrough with screenshots: [docs/getting-started.md](docs/getting-started.md)

---

## Also worth doing

- **[Wire up the HA Energy dashboard](docs/energy-dashboard.md)** — the gateway
  exposes the right kWh totals, so the built-in Energy page works properly
  including solar, battery and grid import/export.
- **[Entity reference](docs/entity-reference.md)** — every entity each product
  publishes, if you want to build your own cards.
- **[Entity naming](docs/entity-naming.md)** — only needed if you run two of the
  same product, or adopted a device on pre-August-2026 firmware.
- **[Garage as a real HA door](docs/garage-cover.md)** — a small firmware
  addition turns the garage into a `cover` entity: standard garage card, voice
  control, mobile app openable.
- **[Troubleshooting](docs/troubleshooting.md)** — entities missing, `unknown`
  values, device not discovered.

---

## Compatibility

- Home Assistant **2024.11 or newer** (the dashboards use the sections layout and
  the `heading` card).
- SI Gateway supports Sunsynk and Deye hybrid inverters, single-phase and
  three-phase. Three-phase uses a different register map — use the matching file.
- Everything here is LAN-local. Nothing in this repo talks to a cloud service.

---

## Contributing

Found an entity we missed, or built a better card? Pull requests welcome. If you
are running an inverter model we have not tested, an issue with the model number
and what does or does not populate is genuinely useful.

## About

Solaire Intelligence builds installer-friendly smart energy and automation
hardware in South Africa: local logic, cloud-optional operation, Home Assistant
compatibility by default.

- Web: [solaire-intelligence.co.za](https://solaire-intelligence.co.za)
- SI Gateway (Sunsynk & Deye, RS485, local): [solaire-intelligence.co.za/si-gateway](https://solaire-intelligence.co.za/si-gateway)
- Guide: [How to connect a Sunsynk or Deye inverter to Home Assistant](https://solaire-intelligence.co.za/sunsynk-deye-home-assistant)
- Compared: [SI Gateway vs the Sunsynk WiFi dongle](https://solaire-intelligence.co.za/sunsynk-wifi-dongle-alternative)

## Licence

MIT — see [LICENSE](LICENSE). Use these, fork these, ship these.
