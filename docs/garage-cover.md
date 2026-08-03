# Making the garage a real Home Assistant door

Out of the box, SI Access gives Home Assistant a **button** (trigger) and a
**binary sensor** (door state). That works, and the garage dashboard in this
repo is built on it.

But Home Assistant has a first-class concept for doors — the `cover` domain —
and a button plus a binary sensor is not it. Exposing the door as a `cover`
gets you:

- the standard **garage door card**, with a real open/close control
- **voice control** — "Hey Google, close the garage" — via Google, Alexa or Siri,
  which will not operate a `button` entity for safety reasons
- an **openable in the HA mobile app**, including the lock screen widget
- correct behaviour in **Presence / leaving-home** automations, which look for
  `cover` entities when asking "did I leave anything open?"

This is a firmware addition, not a dashboard change.

## The ESPHome addition

Add this to the gate product config, alongside the existing `gate_trigger_out`
switch and `gate_input` binary sensor:

```yaml
cover:
  - platform: template
    name: "Garage Door"
    id: garage_door
    device_class: garage
    assumed_state: false

    # Door position comes from the opto input.
    #   input ENERGISED  = door closed   (reed switch on the bottom rail)
    # If yours reads the other way round, swap CLOSED and OPEN here.
    lambda: |-
      if (id(gate_input).state) {
        return COVER_CLOSED;
      } else {
        return COVER_OPEN;
      }

    # A single-button opener cycles open -> stop -> close, so every action is
    # the same 500 ms pulse. The guards stop HA from pulsing when the door is
    # already where it was asked to go.
    open_action:
      - if:
          condition:
            lambda: 'return id(gate_input).state;'   # only if currently closed
          then:
            - script.execute: pulse_gate

    close_action:
      - if:
          condition:
            lambda: 'return !id(gate_input).state;'  # only if currently open
          then:
            - script.execute: pulse_gate

    stop_action:
      - script.execute: pulse_gate
```

Then make the binary sensor internal so the door does not appear twice in Home
Assistant — the cover replaces it:

```yaml
binary_sensor:
  - platform: gpio
    id: gate_input
    internal: true          # was: name: "Gate Input"
    # ... rest unchanged
```

## Once it is flashed

In `dashboards/*/si-garage.yaml`, replace the two conditional state cards with:

```yaml
          - type: tile
            entity: cover.si_access_garage_door
            name: Garage
            features:
              - type: cover-open-close
```

## Worth knowing before you ship it

**A single-button opener cannot be commanded reliably.** The pulse means "next
state in the cycle", so if the door is mid-travel, `open_action` and
`close_action` are guesses. The guards above cover the common cases (fully open,
fully closed) and do nothing sensible mid-travel — which is the honest outcome,
and safer than pulsing blind.

**Two inputs would fix that**, if the opener exposes both limits. With separate
open and closed inputs you get true intermediate state (`OPENING`, `CLOSING`)
and the guards become exact. The SI Node board has spare GPIOs for a second
opto input.

**Safety.** A garage door is the one automation in a house that can injure
someone or crush a car. Voice and app control mean the door can be operated by
someone who cannot see it. Anything you ship should keep the opener's own
photo-eye and auto-reverse in the loop — never bypass them — and it is worth
saying so plainly in your own product documentation, not just relying on the
opener manufacturer having said it.
