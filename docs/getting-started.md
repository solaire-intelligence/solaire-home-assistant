# Getting started

## 1. Let Home Assistant find the device

SI devices run ESPHome with the native API **open** — no encryption key, no
password. That is a deliberate product decision: it means Home Assistant
discovers them over mDNS and adds them with one click, the same way an official
integration would.

Go to **Settings → Devices & Services**. You should see a discovered card:

```
ESPHome
si-gateway-xxxxxx
[ CONFIGURE ]
```

Click **Configure**, then **Submit**. That is the whole integration step.

If nothing appears, see [troubleshooting.md](troubleshooting.md#device-not-discovered).

## 2. Rename the device

This step is what makes the dashboards in this repo work with no edits.

1. **Settings → Devices & Services → ESPHome → your device**
2. Click the **pencil** icon top right
3. Set the name to exactly one of:

   | Product | Name to use | Entities become |
   |---|---|---|
   | SI Gateway | `SI Gateway` | `sensor.si_gateway_…` |
   | SI Water | `SI Water` | `sensor.si_water_…` |
   | SI Pool | `SI Pool` | `sensor.si_pool_…` |
   | SI Gate | `SI Gate` | `sensor.si_gate_…` |

4. When Home Assistant asks **"Do you also want to rename the entity IDs?"**,
   click **Rename**.

> **More than one of the same product?** Name them `SI Pool` and `SI Pool 2`, then
> retarget the second dashboard — see [entity-naming.md](entity-naming.md).

## 3. Create a dashboard

**Settings → Dashboards → + Add Dashboard → New dashboard from scratch.**

Give it a title (`Solar`, `Water`, whatever) and an icon. Click **Create**, then
**Open**.

## 4. Paste the YAML

1. Click the **pencil** icon (top right) to enter edit mode
2. Click the **⋮** menu (top right) → **Raw configuration editor**
3. Select everything in the editor and delete it
4. Open the dashboard file you want from [`dashboards/`](../dashboards), copy the
   entire file, paste it in
5. **Save**, then close the editor

The dashboard renders immediately.

## 5. If you chose Pro

The Pro dashboards need two frontend cards. Both are one-click installs:

1. **HACS → Frontend → Explore & download repositories**
2. Search for **Mushroom**, download it
3. Search for **apexcharts-card**, download it
4. Reload your browser with a hard refresh (Ctrl-Shift-R / Cmd-Shift-R)

If a card shows *"Custom element doesn't exist"*, it means one of these is not
installed yet, or the browser is still holding the old cached frontend.

## 6. First things to set

Once the dashboard is up, a few values are worth setting on day one.

### SI Gateway

On the **Solar** view:

- **Array size (kWp)** — your actual installed panel capacity. The surplus
  calculation and the independence percentages use it.
- **Tariff** — what you pay per kWh. Drives the savings and grid cost figures.

### SI Water

On the **Setup** view:

- **Total volume (L)** and **Tank height (cm)** — measure the tank, do not guess.
  Every level percentage on the dashboard derives from these two numbers.
- Then work down the **Set points** section. The device applies them in the order
  Critical override → Emergency → Normal fill → Municipal.

### SI Pool

On the **Setup** view:

- **Timer windows** first — this is the baseline schedule.
- Then **Surplus thresholds**. Give the pump a lower threshold than the heat pump
  so the pump stages on first as surplus climbs.

### SI Gate

On the **Gate** view:

- **Delay between gates** — how long the ESP waits between triggering the first
  gate and the second in an Enter or Exit sequence. Start around 20 s and adjust
  to your driveway.

## Where to next

- [Energy dashboard](energy-dashboard.md) — wire the gateway into the built-in HA
  Energy page
- [Entity reference](entity-reference.md) — build your own cards
- [Troubleshooting](troubleshooting.md)
