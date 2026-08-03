# Examples

Dashboards for setups that are **not shipping products** — bespoke rigs, one-off
installs, and configurations built for a specific site.

Useful as a starting point if you are building something similar. Do not expect
the entities in these files to exist on a device you bought.

## `two-gate-espnow-*.yaml`

A two-gate property: a top gate at the house and a bottom gate at the road, with
the bottom gate triggered over ESP-NOW from the top unit. Adds Enter and Exit
sequences (one button, both gates, with a settable delay between them — the whole
sequence runs on the ESP32), plus link quality, battery and reset diagnostics
telemetered back from the bottom unit.

![Two-gate dashboard](../images/two-gate-espnow-pro.png)

Built for one specific installation. The ESP-NOW bottom-gate link is not part of
any SI product.
