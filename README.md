# FTC Deck Controller

A [Decky Loader](https://decky.xyz) plugin that makes a Steam Deck a **wired PS4 controller for an FTC Driver Hub**, with a **live field map of the robot**: tap the map and the robot drives there.

It's a separate copy of [Deck as Controller](https://github.com/jmedina21/deck-as-controller) by jmedina21 (MIT license, see `LICENSE`). Both plugins can be installed at the same time, and this one doesn't change or share anything with the original. The original's README is in `README.upstream.md`.

## Install (Game Mode, no Desktop Mode needed)

1. **Turn on USB device mode in the Deck's BIOS** (once). With the Deck off, hold **Volume +** and press **Power** → **Setup Utility** → **Advanced → USB Configuration → USB Dual Role Device → DRD** → save and exit.
2. In Decky's settings (⋯ → Decky → ⚙): **General → Developer mode → on**.
3. **Developer → Install Plugin from URL**, and paste:
   ```
   https://github.com/DJtsdk/ftc-deck-controller/releases/latest/download/ftc-deck-controller.zip
   ```
4. **FTC Deck Controller** shows up in the ⋯ menu as its own entry.

## Update

⋯ → **FTC Deck Controller** → **Updates** → **Check for updates** → **Install version …**. Decky restarts with the new version.

## Use

1. Turn **off** "Use as controller" in the normal Deck as Controller plugin, if it's on. Only one plugin can hold the Deck's controls, and FTC Deck Controller tells you if the other one is on.
2. In FTC Deck Controller, turn on **Use as controller** and plug the Deck into the **Driver Hub** with a USB-C cable.
3. The Deck won't go to sleep while **Use as controller** is on (option **Keep the Deck awake**).
4. The screen goes black while connected (option **Screen off while connected**). Tap it to show the map.
   - **While the robot is in INIT** the map says **SET START**. Pick **RED** or **BLUE**, then a **start corner**. Each button shows … until the robot confirms it (the Deck also buzzes), then ✓. Or tap where the robot is sitting (drag = which way it faces). Either way the robot puts it into Pedro, and the map shows it there.
   - **Tap** = drive there. **Drag** = drive there and face the direction you dragged.
   - **Route AI** (on by default) picks the fastest way around the field elements and learns from every drive how long routes take on your robot. The panel shows its guess and the real time. Turn on **Practice** during practice so it sometimes tries a close runner-up and learns faster. Leave it off in matches.
   - **STOP** cancels. **Any stick** also cancels, and the driver takes over right away.
   - **Rotate map** turns the field to match where you stand.
   - **Hold ⋯ for 2 s** to quit controller mode and get the Deck back.

The robot runs the other half (`DeckLink.java` in the team's robot code).

## How it works

- **Controller type:** a DualShock 4 (USB, `054C:09CC`). The FTC SDK only knows PS4 controllers, and Android has no PS5 driver.
- **Robot → Deck:** the robot sets the controller's light bar color. Each color is one 24-bit frame: either a POSE frame (x, y, heading) or a STATUS frame (state + target). The plugin reads it from the USB output report. See `PROTOCOL.md`.
- **Deck → Robot:** a tap is sent as touchpad finger 1 at that field point, and the heading as finger 2. The Deck's real trackpads never reach the touchpad, so a thumb can't send the robot anywhere.

Changes from Deck as Controller:
- `py_modules/sdcd/profiles/dualshock4.py`: the PS4 USB controller type. It's the only type here.
- `py_modules/sdcd/ftc.py`: the robot link.
- `py_modules/sdcd/update.py`: updates from this repo's releases.
- `dist/index.js`: the field map (`FieldMap`) and the Updates section.
- Its own name, folder, settings, USB gadget and overlays. Its cleanup never touches Bluetooth, so it can't end the original plugin's Bluetooth session.

## Field picture

The map shows the 2026-27 **BIOBUZZ** field. The picture comes from the [Pedro Pathing Visualizer](https://github.com/Pedro-Pathing/Visualizer) (Apache-2.0 license) and is embedded in `dist/index.js` as `FIELD_IMAGE`. It isn't affiliated with or endorsed by FIRST.

## Releasing a new version

```
./release.sh 1.0.1 "What changed"
```
This bumps `package.json`, builds `ftc-deck-controller.zip`, tags it, and creates the GitHub release. Decks then see it under **Check for updates**.
