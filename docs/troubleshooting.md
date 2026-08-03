# Troubleshooting

## Device not discovered

Home Assistant finds ESPHome devices over mDNS on the local network.

- **Same subnet?** The device and HA must be on the same VLAN, or mDNS has to be
  reflected across them. Most "HA cannot see it" reports are a guest-network or
  IoT-VLAN split.
- **2.4 GHz?** SI hardware is ESP32 — 2.4 GHz only. If your router presents one
  SSID for both bands, the device is fine; if you have a 5 GHz-only SSID, it will
  never join it.
- **Add it by hand.** Settings → Devices & Services → **+ Add Integration** →
  **ESPHome** → enter the device's IP or its `.local` hostname, port `6053`,
  leave the encryption key blank.
- **Find the IP** from your router's DHCP table — look for a hostname starting
  `si-gateway-`, `si-water-`, `si-pool-` or `si-gate-` (the hostname
  still says gate; the Home Assistant name is SI Access).

## It asks for an encryption key

It should not. SI ships the API open on purpose. If HA is prompting for a key,
you are most likely looking at a *different* ESPHome device on your network.
Check the hostname it is asking about.

## Cards say "Entity not available"

Almost always the device slug. The dashboards assume `si_gateway`, `si_water`,
`si_pool`, `si_access`.

Go to **Developer Tools → States** and filter on `battery_soc` (gateway),
`tank_level` (water), `pool_temperature` (pool) or `gate_state` (access). Read the
entity ID you actually have, then follow
[entity-naming.md](entity-naming.md) — either rename the device or retarget the
file.

## "Custom element doesn't exist: mushroom-template-card"

You are on a Pro dashboard without the cards installed.

- HACS → Frontend → download **Mushroom** and **apexcharts-card**
- Hard-refresh the browser (Ctrl-Shift-R / Cmd-Shift-R)
- Still broken? Settings → Dashboards → ⋮ → **Resources** and check both are
  listed

Or just use the Core dashboard, which needs neither.

## Inverter values show `unknown` or `unavailable`

The gateway reads the inverter over RS485 Modbus. `unknown` on *everything*
means the Modbus link is down; `unknown` on *some* things usually means those
registers are not implemented on your model.

Check in this order:

1. **A and B swapped.** By far the most common. Swap the two data wires and give
   it 30 seconds.
2. **Modbus address.** The gateway polls address `1`. If something else on the
   bus (a dongle, a meter, an energy monitor) is also on `1`, one of them has to
   move.
3. **Nothing else on the port.** Sunsynk's own WiFi dongle and the gateway can
   coexist, but only if they are on different RS485 ports. Sharing one port
   causes intermittent dropouts that look like a flaky sensor.
4. **Termination.** On a long run (over about 10 m) you need 120 Ω across A and B
   at the far end.

The device's own web page — `http://si-gateway-xxxxxx.local` — shows live values
independently of Home Assistant. If they are wrong there, it is a wiring or bus
problem, not an HA problem.

## Settings values read `unknown` but live values are fine

Some inverters refuse bulk reads in the settings register block and will only
answer one register at a time. SI firmware already handles this by reading those
entities individually, but they refresh on a slower cycle — give it three or four
minutes after a boot before deciding a setting is broken.

## A switch flips back on its own

That is the device overruling you, and it is working as designed.

- **SI Water** — with **Auto mode** on, the device re-evaluates every 60 seconds
  and puts the pump where its own logic says it belongs. Turn Auto mode off to
  hold it by hand.
- **SI Pool** — the timer and the surplus logic both act on the pump. Read
  `sensor.si_pool_ecm_pump_reason`; the controller writes down exactly why.
- **SI Gateway** — if the inverter's own Use Timer is on, it will re-apply its
  programmed slots over the top of a manual change.

## History is empty after renaming the device

If you renamed the device but told HA **not** to rename the entity IDs, and then
renamed them separately later, you have new entity IDs with no recorder history.
Nothing to recover — it fills in from now on.

## Something else

Open an issue with:

- Home Assistant version
- Product and firmware serial (`sensor.si_*_serial_number`)
- Inverter make and model, if it is a gateway problem
- What the device's own web page shows versus what Home Assistant shows
