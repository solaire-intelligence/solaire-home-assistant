# Getting started

Two steps. Adopt the device, paste the dashboard.

## 1. Let Home Assistant find the device

SI devices run ESPHome with the native API **open** — no encryption key, no
password. That is a deliberate product decision: Home Assistant discovers them
over mDNS and adds them with one click, the same way an official integration
would.

Go to **Settings → Devices & Services**. You should see a discovered card:

```
ESPHome
si-gateway-xxxxxx
[ CONFIGURE ]
```

Click **Configure**, then **Submit**. That is the whole integration step.

Your entities now exist as `sensor.si_gateway_…`, `sensor.si_water_…`,
`sensor.si_pool_…` or `sensor.si_access_…`, which is exactly what the dashboards
in this repo expect. Nothing to rename, nothing to edit.

If nothing appears, see [troubleshooting.md](troubleshooting.md#device-not-discovered).

## 2. Paste the dashboard

**Settings → Dashboards → + Add Dashboard → New dashboard from scratch.** Give
it a title and icon, click **Create**, then **Open**.

1. Click the **pencil** icon (top right) to enter edit mode
2. Click the **⋮** menu (top right) → **Raw configuration editor**
3. Select everything in the editor and delete it
4. Open the dashboard file you want from [`dashboards/`](../dashboards), copy the
   entire file, paste it in
5. **Save**, then close the editor

The dashboard renders immediately.

Use the **`core/`** file if you want it to work right now with nothing else
installed. Use the **`pro/`** file if you have — or don't mind installing —
Mushroom and ApexCharts.

## 3. If you chose Pro

Two frontend cards, both one-click installs:

1. **HACS → Frontend → Explore & download repositories**
2. Search for **Mushroom**, download it
3. Search for **apexcharts-card**, download it
4. Hard-refresh the browser (Ctrl-Shift-R / Cmd-Shift-R)

If a card shows *"Custom element doesn't exist"*, one of those two is missing or
the browser is still serving the old cached frontend.

## 4. First things to set

A few values are worth setting on day one.

### SI Gateway

On the **Solar** view:

- **Array size (kWp)** — your actual installed panel capacity. The surplus
  calculation and the independence percentages use it.
- **Tariff** — what you pay per kWh. Drives the savings and grid cost figures.

### SI Water

On the **Setup** view:

- **Total volume (L)** and **Tank height (cm)** — measure the tank, do not guess.
  Every level percentage derives from these two numbers.
- Then work down **Set points**. The device applies them in the order
  Critical override → Emergency → Normal fill → Municipal.

### SI Pool

On the **Setup** view:

- **Timer windows** first — that is the baseline schedule.
- Then **Surplus thresholds**. Give the pump a lower threshold than the heat pump
  so it stages on first as surplus climbs.

### SI Access

On the **Gate** view:

- **Delay between gates** — how long the ESP waits between triggering the first
  gate and the second in an Enter or Exit sequence. Start around 20 s and adjust
  to your driveway.

## Running more than one of the same product?

Two SI Pools in one Home Assistant will collide — the second becomes
`sensor.si_pool_2_…`. See [entity-naming.md](entity-naming.md) for how to handle
that. Most installs never hit it.

## Where to next

- [Energy dashboard](energy-dashboard.md) — wire the gateway into the built-in HA
  Energy page
- [Entity reference](entity-reference.md) — build your own cards
- [Troubleshooting](troubleshooting.md)
