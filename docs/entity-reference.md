# Entity reference

Every entity each SI product publishes to Home Assistant over the ESPHome API.

Generated from the shipping firmware — if something here is missing on your
device, it is either a register your inverter model does not implement or a
firmware version difference. See [troubleshooting.md](troubleshooting.md).

Entity IDs below assume the device has been renamed to the clean slug
(`SI Gateway`, `SI Water`, `SI Pool`, `SI Gate`) as described in
[entity-naming.md](entity-naming.md).

Entities marked *config* or *diagnostic* are hidden from the default
auto-generated dashboard by Home Assistant, but they exist and can be placed on a
card like any other.


---

## SI Gateway — single-phase

144 entities.


### Sensors

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `sensor.si_gateway_inverter_battery_temperature` | Inverter Battery Temperature | °C |  |
| `sensor.si_gateway_inverter_battery_voltage` | Inverter Battery Voltage | V |  |
| `sensor.si_gateway_inverter_battery_soc` | Inverter Battery SOC | % |  |
| `sensor.si_gateway_inverter_battery_power` | Inverter Battery Power | W |  |
| `sensor.si_gateway_inverter_battery_current` | Inverter Battery Current | A |  |
| `sensor.si_gateway_inverter_battery_charge_limit_current` | Inverter Battery Charge Limit Current | A |  |
| `sensor.si_gateway_inverter_battery_discharge_limit_current` | Inverter Battery Discharge Limit Current | A |  |
| `sensor.si_gateway_inverter_battery_capacity_shutdown` | Inverter Battery Capacity Shutdown | % |  |
| `sensor.si_gateway_inverter_battery_restart_capacity` | Inverter Battery Restart Capacity | % |  |
| `sensor.si_gateway_inverter_battery_low_capacity` | Inverter Battery Low Capacity | % |  |
| `sensor.si_gateway_inverter_battery_shutdown_voltage` | Inverter Battery Shutdown voltage | V |  |
| `sensor.si_gateway_inverter_battery_restart_voltage` | Inverter Battery Restart voltage | V |  |
| `sensor.si_gateway_inverter_battery_low_voltage` | Inverter Battery Low voltage | V |  |
| `sensor.si_gateway_inverter_battery_equalization_voltage` | Inverter Battery Equalization voltage | V |  |
| `sensor.si_gateway_inverter_battery_absorption_voltage` | Inverter Battery Absorption voltage | V |  |
| `sensor.si_gateway_inverter_battery_float_voltage` | Inverter Battery Float voltage | V |  |
| `sensor.si_gateway_inverter_inverter_power` | Inverter Inverter Power | W |  |
| `sensor.si_gateway_inverter_inverter_voltage` | Inverter Inverter Voltage | V |  |
| `sensor.si_gateway_inverter_inverter_current` | Inverter Inverter Current | A |  |
| `sensor.si_gateway_inverter_inverter_frequency` | Inverter Inverter Frequency | Hz |  |
| `sensor.si_gateway_inverter_rated_power` | Inverter Rated Power | W |  |
| `sensor.si_gateway_inverter_grid_frequency` | Inverter Grid Frequency | Hz |  |
| `sensor.si_gateway_inverter_grid_power` | Inverter Grid Power | W |  |
| `sensor.si_gateway_inverter_grid_ld_power_167` | Inverter Grid LD Power 167 | W |  |
| `sensor.si_gateway_inverter_grid_l2_power_168` | Inverter Grid L2 Power 168 | W |  |
| `sensor.si_gateway_inverter_grid_voltage` | Inverter Grid Voltage | V |  |
| `sensor.si_gateway_inverter_grid_current` | Inverter Grid Current | A |  |
| `sensor.si_gateway_inverter_grid_ct_power` | Inverter Grid CT Power | W |  |
| `sensor.si_gateway_inverter_load_power` | Inverter Load Power | W |  |
| `sensor.si_gateway_inverter_load_l1_power` | Inverter Load L1 Power | W |  |
| `sensor.si_gateway_inverter_load_l2_power` | Inverter Load L2 Power | W |  |
| `sensor.si_gateway_inverter_load_frequency` | Inverter Load Frequency | Hz |  |
| `sensor.si_gateway_inverter_pv1_power` | Inverter PV1 Power | W |  |
| `sensor.si_gateway_inverter_pv1_voltage` | Inverter PV1 Voltage | V |  |
| `sensor.si_gateway_inverter_pv1_current` | Inverter PV1 Current | A |  |
| `sensor.si_gateway_inverter_pv2_power` | Inverter PV2 Power | W |  |
| `sensor.si_gateway_inverter_pv2_voltage` | Inverter PV2 Voltage | V |  |
| `sensor.si_gateway_inverter_pv2_current` | Inverter PV2 Current | A |  |
| `sensor.si_gateway_inverter_solar_power` | Inverter Solar Power | W |  |
| `sensor.si_gateway_inverter_aux_power` | Inverter AUX Power | W |  |
| `sensor.si_gateway_inverter_essential_power` | Inverter Essential Power | W |  |
| `sensor.si_gateway_inverter_essential_power_1` | Inverter Essential Power 1 | W |  |
| `sensor.si_gateway_inverter_nonessential_power` | Inverter Nonessential Power | W |  |
| `sensor.si_gateway_inverter_nonessential_power_1` | Inverter Nonessential Power 1 | W |  |
| `sensor.si_gateway_inverter_day_battery_charge` | Inverter Day Battery Charge | kWh |  |
| `sensor.si_gateway_inverter_day_battery_discharge` | Inverter Day Battery Discharge | kWh |  |
| `sensor.si_gateway_inverter_total_battery_charge` | Inverter Total Battery Charge | kWh |  |
| `sensor.si_gateway_inverter_total_battery_discharge` | Inverter Total Battery Discharge | kWh |  |
| `sensor.si_gateway_inverter_day_grid_import` | Inverter Day Grid Import | kWh |  |
| `sensor.si_gateway_inverter_day_grid_export` | Inverter Day Grid Export | kWh |  |
| `sensor.si_gateway_inverter_total_grid_import` | Inverter Total Grid Import | kWh |  |
| `sensor.si_gateway_inverter_total_grid_export` | Inverter Total Grid Export | kWh |  |
| `sensor.si_gateway_inverter_day_load_energy` | Inverter Day Load Energy | kWh |  |
| `sensor.si_gateway_inverter_total_load_energy` | Inverter Total Load Energy | kWh |  |
| `sensor.si_gateway_inverter_total_pv_energy` | Inverter Total PV Energy | kWh |  |
| `sensor.si_gateway_inverter_day_pv_energy` | Inverter Day PV Energy | kWh |  |
| `sensor.si_gateway_inverter_day_pv_energy_local` | Inverter Day PV Energy Local | kWh |  |
| `sensor.si_gateway_inverter_day_battery_charge_energy_local` | Inverter Day Battery Charge Energy Local | kWh |  |
| `sensor.si_gateway_inverter_day_battery_discharge_energy_local` | Inverter Day Battery Discharge Energy Local | kWh |  |
| `sensor.si_gateway_inverter_day_load_energy_local` | Inverter Day Load Energy Local | kWh |  |
| `sensor.si_gateway_inverter_day_grid_import_energy_local` | Inverter Day Grid Import Energy Local | kWh |  |
| `sensor.si_gateway_inverter_day_grid_export_energy_local` | Inverter Day Grid Export Energy Local | kWh |  |
| `sensor.si_gateway_inverter_dc_transformer_temperature` | Inverter DC Transformer Temperature | °C |  |
| `sensor.si_gateway_inverter_radiator_temperature` | Inverter Radiator Temperature | °C |  |
| `sensor.si_gateway_inverter_overall_state` | Inverter Overall State |  |  |
| `sensor.si_gateway_inverter_time_slot_1` | Inverter Time Slot 1 |  |  |
| `sensor.si_gateway_inverter_time_slot_2` | Inverter Time Slot 2 |  |  |
| `sensor.si_gateway_inverter_time_slot_3` | Inverter Time Slot 3 |  |  |
| `sensor.si_gateway_inverter_time_slot_4` | Inverter Time Slot 4 |  |  |
| `sensor.si_gateway_inverter_time_slot_5` | Inverter Time Slot 5 |  |  |
| `sensor.si_gateway_inverter_time_slot_6` | Inverter Time Slot 6 |  |  |
| `sensor.si_gateway_inverter_serial` | Inverter Serial |  |  |
| `sensor.si_gateway_si_surplus_scale` | SI Surplus Scale |  |  |
| `sensor.si_gateway_grid_dependency_today` | Grid Dependency Today | % |  |
| `sensor.si_gateway_solar_independence_today` | Solar Independence Today | % |  |
| `sensor.si_gateway_grid_cost_today` | Grid Cost Today | R |  |
| `sensor.si_gateway_grid_cost_month` | Grid Cost Month | R |  |
| `sensor.si_gateway_grid_cost_lifetime` | Grid Cost Lifetime | R |  |
| `sensor.si_gateway_solar_savings_today` | Solar Savings Today | R |  |
| `sensor.si_gateway_solar_savings_month` | Solar Savings Month | R |  |
| `sensor.si_gateway_solar_savings_lifetime` | Solar Savings Lifetime | R |  |
| `sensor.si_gateway_si_surplus_tier` | SI Surplus Tier |  |  |
| `sensor.si_gateway_si_boost_remaining` | SI Boost Remaining |  |  |
| `sensor.si_gateway_si_wifi_networks` | SI WiFi Networks |  | diagnostic |
| `sensor.si_gateway_si_identity` | SI Identity |  |  |
| `sensor.si_gateway_si_serial` | SI Serial |  |  |
| `sensor.si_gateway_si_claim_result` | SI Claim Result |  |  |


### Binary sensors

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `binary_sensor.si_gateway_inverter_grid_connected_status` | Inverter Grid Connected Status |  |  |
| `binary_sensor.si_gateway_inverter_gen_peak_shaving_status` | Inverter Gen Peak Shaving Status |  |  |
| `binary_sensor.si_gateway_inverter_grid_peak_shaving_status` | Inverter Grid Peak Shaving Status |  |  |


### Switches

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `switch.si_gateway_inverter_toggle_grid_charge` | Inverter Toggle Grid Charge |  |  |
| `switch.si_gateway_inverter_toggle_generator_charge` | Inverter Toggle Generator Charge |  |  |
| `switch.si_gateway_inverter_toggle_force_generator` | Inverter Toggle Force Generator |  |  |
| `switch.si_gateway_inverter_toggle_solar_sell` | Inverter Toggle Solar sell |  |  |
| `switch.si_gateway_inverter_toggle_system_timer` | Inverter Toggle System Timer |  |  |
| `switch.si_gateway_si_battery_boost` | SI Battery Boost |  |  |


### Numbers (settings)

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `number.si_gateway_inverter_prog1_time` | Inverter Prog1 Time |  |  |
| `number.si_gateway_inverter_prog2_time` | Inverter Prog2 Time |  |  |
| `number.si_gateway_inverter_prog3_time` | Inverter Prog3 Time |  |  |
| `number.si_gateway_inverter_prog4_time` | Inverter Prog4 Time |  |  |
| `number.si_gateway_inverter_prog5_time` | Inverter Prog5 Time |  |  |
| `number.si_gateway_inverter_prog6_time` | Inverter Prog6 Time |  |  |
| `number.si_gateway_inverter_prog1_capacity` | Inverter Prog1 Capacity | % |  |
| `number.si_gateway_inverter_prog2_capacity` | Inverter Prog2 Capacity | % |  |
| `number.si_gateway_inverter_prog3_capacity` | Inverter Prog3 Capacity | % |  |
| `number.si_gateway_inverter_prog4_capacity` | Inverter Prog4 Capacity | % |  |
| `number.si_gateway_inverter_prog5_capacity` | Inverter Prog5 Capacity | % |  |
| `number.si_gateway_inverter_prog6_capacity` | Inverter Prog6 Capacity | % |  |
| `number.si_gateway_inverter_prog1_power` | Inverter Prog1 Power | W |  |
| `number.si_gateway_inverter_prog2_power` | Inverter Prog2 Power | W |  |
| `number.si_gateway_inverter_prog3_power` | Inverter Prog3 Power | W |  |
| `number.si_gateway_inverter_prog4_power` | Inverter Prog4 Power | W |  |
| `number.si_gateway_inverter_prog5_power` | Inverter Prog5 Power | W |  |
| `number.si_gateway_inverter_prog6_power` | Inverter Prog6 Power | W |  |
| `number.si_gateway_inverter_prog1_voltage` | Inverter Prog1 Voltage | V |  |
| `number.si_gateway_inverter_prog2_voltage` | Inverter Prog2 Voltage | V |  |
| `number.si_gateway_inverter_prog3_voltage` | Inverter Prog3 Voltage | V |  |
| `number.si_gateway_inverter_prog4_voltage` | Inverter Prog4 Voltage | V |  |
| `number.si_gateway_inverter_prog5_voltage` | Inverter Prog5 Voltage | V |  |
| `number.si_gateway_inverter_prog6_voltage` | Inverter Prog6 Voltage | V |  |
| `number.si_gateway_inverter_grid_charge_battery_current` | Inverter Grid Charge Battery current | A |  |
| `number.si_gateway_inverter_battery_max_charge_current` | Inverter Battery Max Charge current | A |  |
| `number.si_gateway_inverter_battery_max_discharge_current` | Inverter Battery Max Discharge current | A |  |
| `number.si_gateway_inverter_grid_peak_shaving_power` | Inverter Grid Peak shaving power | W |  |
| `number.si_gateway_inverter_max_sell_power` | Inverter Max Sell power | W |  |
| `number.si_gateway_si_solar_peak_kw` | SI Solar Peak kW | kW |  |
| `number.si_gateway_electricity_tariff` | Electricity Tariff | R/kWh |  |
| `number.si_gateway_si_boost_duration` | SI Boost Duration | min |  |
| `number.si_gateway_si_boost_charge_current` | SI Boost Charge Current | A |  |


### Selects

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `select.si_gateway_inverter_energy_pattern` | Inverter Energy Pattern |  |  |
| `select.si_gateway_inverter_work_mode` | Inverter Work Mode |  |  |
| `select.si_gateway_inverter_generator_input` | Inverter Generator Input |  |  |
| `select.si_gateway_inverter_grid_peak_shaving` | Inverter Grid Peak Shaving |  |  |
| `select.si_gateway_inverter_prog1_charge_option` | Inverter Prog1 Charge Option |  |  |
| `select.si_gateway_inverter_prog2_charge_option` | Inverter Prog2 Charge Option |  |  |
| `select.si_gateway_inverter_prog3_charge_option` | Inverter Prog3 Charge Option |  |  |
| `select.si_gateway_inverter_prog4_charge_option` | Inverter Prog4 Charge Option |  |  |
| `select.si_gateway_inverter_prog5_charge_option` | Inverter Prog5 Charge Option |  |  |
| `select.si_gateway_inverter_prog6_charge_option` | Inverter Prog6 Charge Option |  |  |


### Buttons

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `button.si_gateway_setup_claim_device` | Setup: Claim Device |  | config |
| `button.si_gateway_setup_factory_reset` | Setup: Factory Reset |  | config |


### Text inputs

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `text.si_gateway_setup_wifi_ssid` | Setup: WiFi SSID |  | config |
| `text.si_gateway_setup_wifi_password` | Setup: WiFi Password |  | config |
| `text.si_gateway_setup_client_id` | Setup: Client ID |  | config |

---

## SI Gateway — three-phase

123 entities.


### Sensors

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `sensor.si_gateway_inverter_battery_temperature` | Inverter Battery Temperature | °C |  |
| `sensor.si_gateway_inverter_battery_voltage` | Inverter Battery Voltage | V |  |
| `sensor.si_gateway_inverter_battery_soc` | Inverter Battery SOC | % |  |
| `sensor.si_gateway_inverter_battery_current` | Inverter Battery Current | A |  |
| `sensor.si_gateway_inverter_battery_charge_power` | Inverter Battery Charge Power | W |  |
| `sensor.si_gateway_inverter_battery_discharge_power` | Inverter Battery Discharge Power | W |  |
| `sensor.si_gateway_inverter_inverter_power_l1` | Inverter Inverter Power L1 | W |  |
| `sensor.si_gateway_inverter_inverter_power_l2` | Inverter Inverter Power L2 | W |  |
| `sensor.si_gateway_inverter_inverter_power_l3` | Inverter Inverter Power L3 | W |  |
| `sensor.si_gateway_inverter_voltage_l1` | Inverter Voltage L1 | V |  |
| `sensor.si_gateway_inverter_voltage_l2` | Inverter Voltage L2 | V |  |
| `sensor.si_gateway_inverter_voltage_l3` | Inverter Voltage L3 | V |  |
| `sensor.si_gateway_inverter_current_l1` | Inverter Current L1 | A |  |
| `sensor.si_gateway_inverter_current_l2` | Inverter Current L2 | A |  |
| `sensor.si_gateway_inverter_current_l3` | Inverter Current L3 | A |  |
| `sensor.si_gateway_inverter_inverter_frequency` | Inverter Inverter Frequency | Hz |  |
| `sensor.si_gateway_inverter_rated_power` | Inverter Rated Power | W |  |
| `sensor.si_gateway_inverter_grid_frequency` | Inverter Grid Frequency | Hz |  |
| `sensor.si_gateway_inverter_grid_power_l1` | Inverter Grid Power L1 | W |  |
| `sensor.si_gateway_inverter_grid_power_l2` | Inverter Grid Power L2 | W |  |
| `sensor.si_gateway_inverter_grid_power_l3` | Inverter Grid Power L3 | W |  |
| `sensor.si_gateway_inverter_grid_voltage_l1` | Inverter Grid Voltage L1 | V |  |
| `sensor.si_gateway_inverter_grid_current_l1` | Inverter Grid Current L1 | A |  |
| `sensor.si_gateway_inverter_grid_current_l2` | Inverter Grid Current L2 | A |  |
| `sensor.si_gateway_inverter_grid_current_l3` | Inverter Grid Current L3 | A |  |
| `sensor.si_gateway_inverter_grid_power_total` | Inverter Grid Power Total | W |  |
| `sensor.si_gateway_inverter_grid_import_power` | Inverter Grid Import Power | W |  |
| `sensor.si_gateway_inverter_grid_export_power` | Inverter Grid Export Power | W |  |
| `sensor.si_gateway_inverter_load_power_l1` | Inverter Load Power L1 | W |  |
| `sensor.si_gateway_inverter_load_power_l2` | Inverter Load Power L2 | W |  |
| `sensor.si_gateway_inverter_load_power_l3` | Inverter Load Power L3 | W |  |
| `sensor.si_gateway_inverter_load_frequency` | Inverter Load Frequency | Hz |  |
| `sensor.si_gateway_inverter_pv1_power` | Inverter PV1 Power | W |  |
| `sensor.si_gateway_inverter_pv1_voltage` | Inverter PV1 Voltage | V |  |
| `sensor.si_gateway_inverter_pv1_current` | Inverter PV1 Current | A |  |
| `sensor.si_gateway_inverter_pv2_power` | Inverter PV2 Power | W |  |
| `sensor.si_gateway_inverter_pv2_voltage` | Inverter PV2 Voltage | V |  |
| `sensor.si_gateway_inverter_pv2_current` | Inverter PV2 Current | A |  |
| `sensor.si_gateway_inverter_solar_power` | Inverter Solar Power | W |  |
| `sensor.si_gateway_inverter_inverter_power_total` | Inverter Inverter Power Total | W |  |
| `sensor.si_gateway_inverter_essential_power` | Inverter Essential Power | W |  |
| `sensor.si_gateway_inverter_nonessential_power` | Inverter Nonessential Power | W |  |
| `sensor.si_gateway_inverter_day_battery_charge` | Inverter Day Battery Charge | kWh |  |
| `sensor.si_gateway_inverter_day_battery_discharge` | Inverter Day Battery Discharge | kWh |  |
| `sensor.si_gateway_inverter_total_battery_charge` | Inverter Total Battery Charge | kWh |  |
| `sensor.si_gateway_inverter_total_battery_discharge` | Inverter Total Battery Discharge | kWh |  |
| `sensor.si_gateway_inverter_day_grid_import` | Inverter Day Grid Import | kWh |  |
| `sensor.si_gateway_inverter_day_grid_export` | Inverter Day Grid Export | kWh |  |
| `sensor.si_gateway_inverter_total_grid_import` | Inverter Total Grid Import | kWh |  |
| `sensor.si_gateway_inverter_total_grid_export` | Inverter Total Grid Export | kWh |  |
| `sensor.si_gateway_inverter_day_load_energy` | Inverter Day Load Energy | kWh |  |
| `sensor.si_gateway_inverter_total_load_energy` | Inverter Total Load Energy | kWh |  |
| `sensor.si_gateway_inverter_total_pv_energy` | Inverter Total PV Energy | kWh |  |
| `sensor.si_gateway_inverter_day_pv_energy` | Inverter Day PV Energy | kWh |  |
| `sensor.si_gateway_inverter_dc_transformer_temperature` | Inverter DC Transformer Temperature | °C |  |
| `sensor.si_gateway_inverter_radiator_temperature` | Inverter Radiator Temperature | °C |  |
| `sensor.si_gateway_inverter_prog1_time` | Inverter Prog1 Time |  | diagnostic |
| `sensor.si_gateway_inverter_prog2_time` | Inverter Prog2 Time |  | diagnostic |
| `sensor.si_gateway_inverter_prog3_time` | Inverter Prog3 Time |  | diagnostic |
| `sensor.si_gateway_inverter_prog4_time` | Inverter Prog4 Time |  | diagnostic |
| `sensor.si_gateway_inverter_prog5_time` | Inverter Prog5 Time |  | diagnostic |
| `sensor.si_gateway_inverter_prog6_time` | Inverter Prog6 Time |  | diagnostic |
| `sensor.si_gateway_inverter_load_power` | Inverter Load Power | W |  |
| `sensor.si_gateway_inverter_grid_power` | Inverter Grid Power | W |  |
| `sensor.si_gateway_inverter_battery_power` | Inverter Battery Power | W |  |
| `sensor.si_gateway_inverter_grid_voltage` | Inverter Grid Voltage | V |  |
| `sensor.si_gateway_inverter_overall_state` | Inverter Overall State |  | diagnostic |
| `sensor.si_gateway_inverter_time_slot_1` | Inverter Time Slot 1 |  | diagnostic |
| `sensor.si_gateway_inverter_time_slot_2` | Inverter Time Slot 2 |  | diagnostic |
| `sensor.si_gateway_inverter_time_slot_3` | Inverter Time Slot 3 |  | diagnostic |
| `sensor.si_gateway_inverter_time_slot_4` | Inverter Time Slot 4 |  | diagnostic |
| `sensor.si_gateway_inverter_time_slot_5` | Inverter Time Slot 5 |  | diagnostic |
| `sensor.si_gateway_inverter_time_slot_6` | Inverter Time Slot 6 |  | diagnostic |
| `sensor.si_gateway_inverter_serial` | Inverter Serial |  | diagnostic |
| `sensor.si_gateway_si_surplus_scale` | SI Surplus Scale |  |  |
| `sensor.si_gateway_grid_dependency_today` | Grid Dependency Today | % |  |
| `sensor.si_gateway_solar_independence_today` | Solar Independence Today | % |  |
| `sensor.si_gateway_grid_cost_today` | Grid Cost Today | R |  |
| `sensor.si_gateway_grid_cost_month` | Grid Cost Month | R |  |
| `sensor.si_gateway_grid_cost_lifetime` | Grid Cost Lifetime | R |  |
| `sensor.si_gateway_solar_savings_today` | Solar Savings Today | R |  |
| `sensor.si_gateway_solar_savings_month` | Solar Savings Month | R |  |
| `sensor.si_gateway_solar_savings_lifetime` | Solar Savings Lifetime | R |  |
| `sensor.si_gateway_si_surplus_tier` | SI Surplus Tier |  |  |
| `sensor.si_gateway_si_boost_remaining` | SI Boost Remaining |  |  |
| `sensor.si_gateway_si_wifi_networks` | SI WiFi Networks |  | diagnostic |
| `sensor.si_gateway_si_identity` | SI Identity |  |  |
| `sensor.si_gateway_si_serial` | SI Serial |  |  |
| `sensor.si_gateway_si_claim_result` | SI Claim Result |  |  |


### Binary sensors

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `binary_sensor.si_gateway_inverter_grid_connected_status` | Inverter Grid Connected Status |  |  |
| `binary_sensor.si_gateway_inverter_gen_peak_shaving_status` | Inverter Gen Peak Shaving Status |  |  |
| `binary_sensor.si_gateway_inverter_grid_peak_shaving_status` | Inverter Grid Peak Shaving Status |  |  |


### Switches

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `switch.si_gateway_inverter_toggle_grid_charge` | Inverter Toggle Grid Charge |  | config |
| `switch.si_gateway_inverter_toggle_priority_load` | Inverter Toggle Priority Load |  | config |
| `switch.si_gateway_inverter_toggle_system_timer` | Inverter Toggle System Timer |  | config |
| `switch.si_gateway_inverter_toggle_solar_sell` | Inverter Toggle Solar Sell |  | config |
| `switch.si_gateway_si_battery_boost` | SI Battery Boost |  |  |


### Numbers (settings)

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `number.si_gateway_inverter_prog1_capacity` | Inverter Prog1 Capacity | % |  |
| `number.si_gateway_inverter_prog2_capacity` | Inverter Prog2 Capacity | % |  |
| `number.si_gateway_inverter_prog3_capacity` | Inverter Prog3 Capacity | % |  |
| `number.si_gateway_inverter_prog4_capacity` | Inverter Prog4 Capacity | % |  |
| `number.si_gateway_inverter_prog5_capacity` | Inverter Prog5 Capacity | % |  |
| `number.si_gateway_inverter_prog6_capacity` | Inverter Prog6 Capacity | % |  |
| `number.si_gateway_inverter_grid_charge_battery_current` | Inverter Grid Charge Battery Current | A | config |
| `number.si_gateway_si_solar_peak_kw` | SI Solar Peak kW | kW |  |
| `number.si_gateway_electricity_tariff` | Electricity Tariff | R/kWh |  |
| `number.si_gateway_si_boost_duration` | SI Boost Duration | min |  |
| `number.si_gateway_si_boost_charge_current` | SI Boost Charge Current | A |  |


### Selects

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `select.si_gateway_inverter_energy_pattern` | Inverter Energy Pattern |  | config |
| `select.si_gateway_inverter_work_mode` | Inverter Work Mode |  | config |
| `select.si_gateway_inverter_generator_input` | Inverter Generator Input |  | config |
| `select.si_gateway_inverter_grid_peak_shaving` | Inverter Grid Peak Shaving |  | config |
| `select.si_gateway_inverter_prog1_charge_option` | Inverter Prog1 Charge Option |  | config |
| `select.si_gateway_inverter_prog2_charge_option` | Inverter Prog2 Charge Option |  | config |
| `select.si_gateway_inverter_prog3_charge_option` | Inverter Prog3 Charge Option |  | config |
| `select.si_gateway_inverter_prog4_charge_option` | Inverter Prog4 Charge Option |  | config |
| `select.si_gateway_inverter_prog5_charge_option` | Inverter Prog5 Charge Option |  | config |
| `select.si_gateway_inverter_prog6_charge_option` | Inverter Prog6 Charge Option |  | config |


### Buttons

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `button.si_gateway_setup_claim_device` | Setup: Claim Device |  | config |
| `button.si_gateway_setup_factory_reset` | Setup: Factory Reset |  | config |


### Text inputs

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `text.si_gateway_setup_wifi_ssid` | Setup: WiFi SSID |  | config |
| `text.si_gateway_setup_wifi_password` | Setup: WiFi Password |  | config |
| `text.si_gateway_setup_client_id` | Setup: Client ID |  | config |

---

## SI Water

59 entities.


### Sensors

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `sensor.si_water_water_level_raw` | Water Level Raw |  |  |
| `sensor.si_water_water_level_cm` | Water Level (cm) | cm |  |
| `sensor.si_water_tank_level` | Tank Level (%) | % |  |
| `sensor.si_water_tank_volume_l` | Tank Volume (L) | L |  |
| `sensor.si_water_tank_delta_liters_esp` | Tank Delta Liters ESP | L |  |
| `sensor.si_water_water_flow_rate_esp` | Water Flow Rate ESP | L/min |  |
| `sensor.si_water_water_inflow_rate_esp` | Water Inflow Rate ESP | L/min |  |
| `sensor.si_water_water_outflow_rate_esp` | Water Outflow Rate ESP | L/min |  |
| `sensor.si_water_water_inflow_total_esp` | Water Inflow Total ESP | L |  |
| `sensor.si_water_water_outflow_total_esp` | Water Outflow Total ESP | L |  |
| `sensor.si_water_water_inflow_today_esp` | Water Inflow Today ESP | L |  |
| `sensor.si_water_water_outflow_today_esp` | Water Outflow Today ESP | L |  |
| `sensor.si_water_water_inflow_month_esp` | Water Inflow Month ESP | L |  |
| `sensor.si_water_water_outflow_month_esp` | Water Outflow Month ESP | L |  |
| `sensor.si_water_last_water_event` | Last Water Event | L |  |
| `sensor.si_water_previous_water_event` | Previous Water Event | L |  |
| `sensor.si_water_earlier_water_event` | Earlier Water Event | L |  |
| `sensor.si_water_retry_wait_remaining_s` | Retry Wait Remaining (s) | s |  |
| `sensor.si_water_water_system_status` | Water System Status |  |  |
| `sensor.si_water_serial_number` | Serial Number |  |  |


### Binary sensors

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `binary_sensor.si_water_low_tank_warning` | Low Tank Warning |  |  |
| `binary_sensor.si_water_borehole_fault` | Borehole Fault |  |  |
| `binary_sensor.si_water_low_flow_warning` | Low Flow Warning |  |  |
| `binary_sensor.si_water_critical_warning` | Critical Warning |  |  |


### Switches

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `switch.si_water_borehole_pump` | Borehole Pump |  |  |
| `switch.si_water_solenoid_valve` | Solenoid Valve |  |  |
| `switch.si_water_auto_mode` | Auto Mode |  |  |
| `switch.si_water_borehole_enabled` | Borehole Enabled |  |  |
| `switch.si_water_borehole_schedule_enabled` | Borehole Schedule Enabled |  |  |
| `switch.si_water_daily_top_up_enabled` | Daily Top Up Enabled |  |  |
| `switch.si_water_normal_fill_enabled` | Normal Fill Enabled |  |  |
| `switch.si_water_emergency_fill_enabled` | Emergency Fill Enabled |  |  |
| `switch.si_water_municipal_backup_enabled` | Municipal Backup Enabled |  |  |


### Numbers (settings)

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `number.si_water_tank_total_volume_config_l` | Tank Total Volume Config (L) |  |  |
| `number.si_water_tank_height_config_cm` | Tank Height Config (cm) |  |  |
| `number.si_water_low_level_warning_config` | Low Level Warning Config (%) |  |  |
| `number.si_water_water_event_threshold` | Water Event Threshold | L |  |
| `number.si_water_borehole_schedule_start_hour` | Borehole Schedule Start Hour |  |  |
| `number.si_water_borehole_schedule_start_minute` | Borehole Schedule Start Minute |  |  |
| `number.si_water_borehole_schedule_stop_hour` | Borehole Schedule Stop Hour |  |  |
| `number.si_water_borehole_schedule_stop_minute` | Borehole Schedule Stop Minute |  |  |
| `number.si_water_daily_top_up_hour` | Daily Top Up Hour |  |  |
| `number.si_water_daily_top_up_minute` | Daily Top Up Minute |  |  |
| `number.si_water_daily_top_up_target` | Daily Top Up Target (%) | % |  |
| `number.si_water_normal_fill_start_below` | Normal Fill Start Below (%) | % |  |
| `number.si_water_normal_fill_stop_at` | Normal Fill Stop At (%) | % |  |
| `number.si_water_emergency_fill_start` | Emergency Fill Start (%) | % |  |
| `number.si_water_emergency_fill_stop` | Emergency Fill Stop (%) | % |  |
| `number.si_water_critical_override` | Critical Override (%) | % |  |
| `number.si_water_minimum_flow_rate_l_min` | Minimum Flow Rate (L.min) | L/min |  |
| `number.si_water_no_flow_timeout_min` | No Flow Timeout (min) | min |  |
| `number.si_water_maximum_retry_count` | Maximum Retry Count |  |  |
| `number.si_water_municipal_fill_start` | Municipal Fill Start (%) | % |  |
| `number.si_water_municipal_fill_stop` | Municipal Fill Stop (%) | % |  |


### Buttons

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `button.si_water_restart_device` | Restart Device |  |  |
| `button.si_water_borehole_fault_reset` | Borehole Fault Reset |  |  |
| `button.si_water_reset_water_totals` | Reset Water Totals |  |  |
| `button.si_water_reset_water_events` | Reset Water Events |  |  |


### Lights

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `light.si_water_status_led` | Status LED |  |  |

---

## SI Pool

34 entities.


### Sensors

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `sensor.si_pool_pool_temperature` | Pool Temperature |  |  |
| `sensor.si_pool_pool_meter_power` | Pool Meter Power | W |  |
| `sensor.si_pool_pool_meter_voltage` | Pool Meter Voltage | V |  |
| `sensor.si_pool_pool_meter_current` | Pool Meter Current | A |  |
| `sensor.si_pool_ecm_value` | ECM Value |  |  |
| `sensor.si_pool_serial_number` | Serial Number |  |  |
| `sensor.si_pool_filter_status` | Filter Status |  |  |
| `sensor.si_pool_ecm_pump_reason` | ECM Pump Reason |  |  |
| `sensor.si_pool_ecm_heater_reason` | ECM Heater Reason |  |  |


### Binary sensors

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `binary_sensor.si_pool_filter_needs_attention` | Filter Needs Attention |  |  |
| `binary_sensor.si_pool_dry_run_tripped` | Dry Run Tripped |  |  |
| `binary_sensor.si_pool_ecm_available` | ECM Available |  |  |


### Switches

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `switch.si_pool_pump` | Pump |  |  |
| `switch.si_pool_heat_pump` | Heat Pump |  |  |
| `switch.si_pool_light` | Light |  |  |
| `switch.si_pool_spare_relay` | Spare Relay |  |  |
| `switch.si_pool_heat_pump_enable` | Heat Pump Enable |  |  |
| `switch.si_pool_pump_timer_enable` | Pump Timer Enable |  |  |
| `switch.si_pool_dry_run_protection_enable` | Dry Run Protection Enable |  |  |
| `switch.si_pool_ecm_enable` | ECM Enable |  |  |


### Numbers (settings)

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `number.si_pool_pool_target_temperature` | Pool Target Temperature |  |  |
| `number.si_pool_pump_start_hour` | Pump Start Hour |  |  |
| `number.si_pool_pump_stop_hour` | Pump Stop Hour |  |  |
| `number.si_pool_pump_2_start_hour` | Pump 2 Start Hour |  |  |
| `number.si_pool_pump_2_stop_hour` | Pump 2 Stop Hour |  |  |
| `number.si_pool_filter_clean_threshold` | Filter Clean Threshold | W |  |
| `number.si_pool_dry_run_grace_seconds` | Dry Run Grace Seconds | s |  |
| `number.si_pool_pool_pump_ecm_threshold` | Pool Pump ECM Threshold |  |  |
| `number.si_pool_pool_heater_ecm_threshold` | Pool Heater ECM Threshold |  |  |
| `number.si_pool_ecm_hysteresis` | ECM Hysteresis |  |  |
| `number.si_pool_pump_ecm_min_runtime` | Pump ECM Min Runtime | min |  |
| `number.si_pool_heater_ecm_min_runtime` | Heater ECM Min Runtime | min |  |
| `number.si_pool_ecm_stale_timeout` | ECM Stale Timeout | min |  |


### Buttons

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `button.si_pool_dry_run_reset` | Dry Run Reset |  |  |

---

## SI Gate

24 entities.


### Sensors

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `sensor.si_gate_bottom_gate_battery` | Bottom Gate Battery | V | diagnostic |
| `sensor.si_gate_bottom_gate_uptime` | Bottom Gate Uptime | h | diagnostic |
| `sensor.si_gate_bottom_gate_brownouts` | Bottom Gate Brownouts |  | diagnostic |
| `sensor.si_gate_bottom_gate_boots` | Bottom Gate Boots |  | diagnostic |
| `sensor.si_gate_bottom_gate_rssi` | Bottom Gate RSSI | dBm | diagnostic |
| `sensor.si_gate_bottom_gate_remote_rssi` | Bottom Gate Remote RSSI | dBm | diagnostic |
| `sensor.si_gate_serial_number` | Serial Number |  | diagnostic |
| `sensor.si_gate_sequence_state` | Sequence State |  | diagnostic |
| `sensor.si_gate_gate_state` | Gate State |  |  |
| `sensor.si_gate_bottom_gate_reset_reason` | Bottom Gate Reset Reason |  | diagnostic |


### Binary sensors

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `binary_sensor.si_gate_gate_led` | Gate LED |  | diagnostic |
| `binary_sensor.si_gate_motor_a_opening` | Motor A (Opening) |  | diagnostic |
| `binary_sensor.si_gate_motor_b_closing` | Motor B (Closing) |  | diagnostic |
| `binary_sensor.si_gate_both_gates_running` | Both Gates Running |  | diagnostic |
| `binary_sensor.si_gate_bottom_gate_link` | Bottom Gate Link |  | diagnostic |


### Numbers (settings)

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `number.si_gate_both_gates_delay` | Both Gates Delay | s | config |


### Buttons

| Entity ID | Name | Unit | Category |
|---|---|---|---|
| `button.si_gate_gate_trigger` | Gate Trigger |  |  |
| `button.si_gate_pedestrian_trigger` | Pedestrian Trigger |  |  |
| `button.si_gate_bottom_gate_trigger` | Bottom Gate Trigger |  |  |
| `button.si_gate_bottom_pedestrian_trigger` | Bottom Pedestrian Trigger |  |  |
| `button.si_gate_enter` | Enter |  |  |
| `button.si_gate_exit` | Exit |  |  |
| `button.si_gate_cancel_both_gates` | Cancel Both Gates |  |  |
| `button.si_gate_open_both_gates` | Open Both Gates |  | config |
