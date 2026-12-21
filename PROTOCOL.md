# Robot ↔ Deck protocol

Robot side: `DeckLink.java` (team robot code). Deck side: `py_modules/sdcd/ftc.py` and `profiles/dualshock4.py`.

---

## Field coordinates

Pedro field coordinates: **0–144 inches** on both axes, heading in degrees **counterclockwise from +x**.

The robot only knows where it is on the field if TeleOp starts it in the right place. Set `Constants.teleOp.startX / startY / startHeadingDeg` to match where the robot starts, facing away from the driver.

---

## Robot → Deck: light bar frames

Every light bar color (R, G, B, each 0–255) is **one complete frame**. A frame never depends on the one before it, so repeated or missed colors don't matter. The robot sends about **20 frames per second**, and every 4th one is a status frame.

### POSE frame (R bit 7 = 0)
| Byte | Bits | Meaning |
|---|---|---|
| R | `0hhhhhhh` | heading = h / 128 × 360° (2.8° steps) |
| G | 0–255 | x = G / 255 × 144 in (0.56 in steps) |
| B | 0–255 | y = B / 255 × 144 in |

### STATUS frame (R bit 7 = 1)
| Byte | Bits | Meaning |
|---|---|---|
| R | `1sss1010` | `sss` = state: 0 MANUAL, 1 DRIVING, 2 ARRIVED, 3 CANCELLED, 4 SETUP (robot in INIT; G/B = the start position it took). The low 4 bits are always `1010` |
| G, B | 0–255 | the current target's x, y (same scale as POSE). 0, 0 = no target |

**Only trust POSE frames when a STATUS frame arrived in the last second.** When no OpMode is running the link, the Driver Station sets its own light bar colors, and those would decode as junk poses.

### Where the color shows up on the Deck
The Driver Station sends the color to the controller as USB output report `0x05`: `[05, flags, 04, 00, rumbleR, rumbleL, R, G, B, ...]`. The color is valid when `flags & 0x02`. The plugin reads it from `/dev/hidg0` (`usb.Link._rx_loop` → `ftc.RobotLink.on_output_report`).

---

## Deck → Robot: touchpad

| Finger | Meaning |
|---|---|
| **Finger 1 down** | Go to this field point: touchpad x left→right = field x 0→144, touchpad y **bottom→top** = field y 0→144 |
| **Finger 2 down** (optional) | Target heading: the direction from the touchpad center to finger 2 |
| **Finger 1 lifted** | Cancel: the robot stops and goes back to manual |

How the robot reacts:
- A new drive starts when finger 1 **goes down**, or **moves more than 1 inch**. To send the same spot twice, lift finger 1 for at least one report in between.
- **Keep finger 1 down** for as long as the target should stay active. The robot holds the target after it arrives.
- **Moving any stick on the controller cancels**, and the driver takes over right away.
- Targets are kept 9 in from the walls (`Constants.deck.wallMargin`).

**DualShock 4 USB input report (0x01):** finger 1 is at bytes 35–38 and finger 2 at 39–42 (byte 34 is the packet counter). Each touch point is `[bit7 = 1 if NOT touching | touch id, x low 8, x high 4 | y low 4 << 4, y high 8]`, with x 0–1919 and y 0–942 (y = 0 at the top).

---

## Testing order

1. Run **Deck Link Test** (Steam Deck group) on the robot. **Nothing moves.**
   - The Deck map should show a fake robot driving counterclockwise circles. Hold **A** and it should freeze at (36, 108), facing 90° (up, toward +y, with the map at 0°).
   - Tap the map. The Driver Hub shows the raw touch values and the decoded field point. If the point comes out mirrored top-to-bottom, set `Constants.deck.flipTouchY = true`.
   - **If the map says "No robot link":** the Driver Station isn't sending light bar colors to the Deck. Touch `/run/sdcd-debug` on the Deck (`sudo touch /run/sdcd-debug`), restart controller mode, and check the plugin log in `~/homebrew/logs/ftc-deck-controller/` for output reports.
2. **Tune Pedro first.** The Foresight values in `Constants` are still placeholders. Go-to won't drive well until the **Foresight Tuner** and **Tests** are done.
3. In **Swerve TeleOp**, with lots of space and a hand near the stop button: tap a point a few feet away. The robot should drive there, and touching a stick should stop it immediately.

## Setup buttons (robot in INIT)

While the robot reports SETUP, the Deck shows alliance and start-corner buttons.

**Deck → robot:** a button is touchpad **finger 2 down with finger 1 up**. Finger 2's x is the button: `button = round((x + 1) / 2 * 16)` with x in -1..1. Buttons: `1` RED, `2` BLUE, `3..6` start corner 0..3 (0 = bottom-left (0, 0), 1 = bottom-right (144, 0), 2 = top-left (0, 144), 3 = top-right (144, 144), map at 0°). The Deck holds the button until the robot confirms it, or for 1.5 s.

**Robot → Deck:** a SETUP INFO frame, sent in place of every other STATUS frame while in SETUP:

| Channel | Bits | Meaning |
|---|---|---|
| R | `10000110` | Magic: bit 7 set, low 4 bits `0110` |
| G | 0..2 | Alliance: 0 none, 1 red, 2 blue |
| B | 0..4 | Start corner + 1 (0 = none) |

The robot also rumbles the controller (`ackRumbleMs`, 250 ms) each time it takes a button. A corner is ignored until an alliance is picked. Start poses for each corner come from `DeckLink.Config.blueStarts` / `redStarts`.


## Route AI (Deck picks the route, robot reports the time)

The Deck plugin runs a small learning model (`aiChoose` / `aiLearn` in `dist/index.js`) that predicts how long a route takes on this robot:
`time = w0 + w1 * length + w2 * sqrt(length) + w3 * turning + w4 * heading change` (online least squares, saved on the Deck). `time` is until the robot has **settled on the spot** (path time + settle time), and the sqrt term covers short drives that never reach full speed.
For each tap it compares the shortest route with every route that turns first at a different corner, and picks the fastest.

**Deck → robot: route choice as buttons.** With the tap, the Deck holds **L3 + R3** (= "data") for up to 0.6 s, or until the robot reports DRIVING to it. It also sends `v` (0..23) = the graph node of the route's first turn point (0 = shortest route):
`v = hat + 6 * Share + 12 * Options`, hat 0..5 = none, right, down-right, down, down-left, left. D-pad **up is never used**, so it can't trigger TeleOp's heading reset. Graph nodes are numbered the same on both sides: 0 = start, 1 = goal, then each obstacle's grown corners (`FieldPlanner.graphNodes` / `planNodes`). The robot reads `v` in `DeckLink.readRouteChoice()` and plans with `FieldPlanner.plan(..., firstVia)`.

**Robot → Deck: RESULT frame**, sent in place of every other STATUS frame outside SETUP:

| Channel | Bits | Meaning |
|---|---|---|
| R | `10000011` | Magic: bit 7 set, low 4 bits `0011` |
| G | 0..255 | The first turn point the robot used (0 = shortest) |
| B | 0..255 | Last Deck drive time in 0.05 s (0 = still driving) |

**Robot → Deck: SETTLE frame**, takes turns with the RESULT frame:

| Channel | Bits | Meaning |
|---|---|---|
| R | `10000101` | Magic: bit 7 set, low 4 bits `0101` |
| G | 0..255 | Time from the path's end until the robot stays within `settleTolIn` (1 in) and `settleTolDeg` (3°) of the target for `settleDwell` (0.15 s), in 0.05 s. 0 = still settling / none, 255 = didn't settle within `settleTimeout` (3 s) |
| B | 0..255 | Where the robot was along the drive direction when the path ended: `128 + 4 × inches` (above 128 = past the spot, below = short of it). 0 = none |

The Deck learns from a drive once it has seen DRIVING, then ARRIVED with a time and the same first turn point, and then a SETTLE frame. It learns `path time + settle time`. A drive that doesn't settle isn't learned as a time, but it is counted. Cancelled drives are ignored. The Deck drops its last RESULT/SETTLE values whenever the robot reports DRIVING, because the robot clears them when a drive starts.

The Deck also keeps running averages of the SETTLE numbers and shows them under the AI ("path ends 1.6 in past the spot (overshoots), settles in 0.4 s"). Use them as a tuning hint for Pedro: a big overshoot or a long settle means the end of the path needs tuning. **Reset AI** (tap twice) clears the model and these averages.
