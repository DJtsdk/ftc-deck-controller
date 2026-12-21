"""FTC robot link: the robot's position comes in on the light bar, tapped targets go out on
the touchpad. The robot side is TeamCode/.../deck/DeckLink.java; protocol: steamdeck/README.md.

    link = RobotLink()
    link.on_output_report(msg)          # every output report the host sends the controller
    link.snapshot()                     # what the map shows
    link.set_target(x, y, heading_deg)  # a tap on the map (field inches)
    link.clear_target()                 # STOP
    link.touch_fingers()                # (finger1, finger2) for the input report touchpad
"""
import math
import threading
import time
from dataclasses import dataclass
from typing import Optional, Tuple

FIELD_IN = 144.0

# DualShock 4 touchpad raw range.
TOUCH_W = 1920
TOUCH_H = 943

STATES = {0: "MANUAL", 1: "DRIVING", 2: "ARRIVED", 3: "CANCELLED", 4: "SETUP"}
STATUS_MAGIC = 0b1010
LINK_TIMEOUT = 1.0  # s without a status frame = no robot OpMode running the link
# A CANCELLED status this long after a tap means the driver took over: drop our target too.
# (Shorter could be a CANCELLED left over from before the tap reached the robot.)
CANCEL_GRACE = 0.6
# In SETUP (robot in INIT), a tap sets the robot's start position. Once the robot reports a
# start within this many inches of the tap, it has it: lift the finger.
SETUP_ACK_IN = 1.5
# SETUP INFO frame (robot in INIT): R = 1xxx0110, G = alliance, B = start corner + 1.
SETUP_MAGIC = 0b0110
ALLIANCES = {1: "RED", 2: "BLUE"}
# Deck buttons go out as finger 2 alone; its x across the pad (0..CMD_LEVELS) is the button.
CMD_LEVELS = 16
CMD_RED, CMD_BLUE, CMD_CORNER0 = 1, 2, 3
# A button stays pressed until the robot shows it took it, or this long (s).
CMD_TIMEOUT = 1.5
# RESULT frame: R = 1xxx0011, G = route's first turn point the robot used (0 = shortest),
# B = last Deck drive time in 0.05 s (0 = still driving).
RESULT_MAGIC = 0b0011
# SETTLE frame: R = 1xxx0101, G = time to settle on the spot after the path ended in 0.05 s
# (0 = settling / none, 255 = didn't settle), B = 128 + 4 * inches past the spot when the path
# ended (below 128 = short of it, 0 = none).
SETTLE_MAGIC = 0b0101
# Route choice: sent with a tap as buttons. L3 + R3 = "data", then v = hat + 6 * Share +
# 12 * Options, hat 0..5 = none, right, down-right, down, down-left, left (never up).
# DS4 hat values for those: 8 = none, 2 = E, 3 = SE, 4 = S, 5 = SW, 6 = W.
ROUTE_HAT = (8, 2, 3, 4, 5, 6)
ROUTE_MAX = 23
# Hold the route buttons this long after a tap (or until the robot shows it's driving).
ROUTE_HOLD = 0.6


@dataclass
class RobotPose:
    x: float            # field inches, 0..144
    y: float            # field inches, 0..144
    heading_deg: float  # 0..360, counterclockwise, 0 = +x


@dataclass
class RobotSetup:
    alliance: Optional[str]   # "RED", "BLUE" or None
    corner: Optional[int]     # 0..3 or None


@dataclass
class RobotResult:
    via: int                  # first turn point the robot's route used (0 = shortest)
    seconds: Optional[float]  # last Deck drive's time, None while driving


@dataclass
class RobotSettle:
    seconds: Optional[float]  # time to settle after the path ended, None while settling / none
    failed: bool              # didn't settle in time
    miss: Optional[float]     # inches past the spot when the path ended (negative = short)


@dataclass
class RobotStatus:
    state: str
    target_x: Optional[float]
    target_y: Optional[float]


# ---- robot -> deck ----------------------------------------------------------------------------

def lightbar_from_output_report(report: bytes) -> Optional[Tuple[int, int, int]]:
    """The light bar RGB in a USB output report (report[0] = report ID), or None."""
    if not report:
        return None
    rid = report[0]
    if rid == 0x05 and len(report) >= 9:
        # DualShock 4: [05, flags, 04, 00, rumbleR, rumbleL, R, G, B, flashOn, flashOff, ...]
        return (report[6], report[7], report[8]) if report[1] & 0x02 else None
    if rid == 0x02 and len(report) >= 48:
        # DualSense: valid_flag1 (byte 2) bit 2 = light bar valid, RGB at bytes 45..47
        return (report[45], report[46], report[47]) if report[2] & 0x04 else None
    return None


def decode_frame(r: int, g: int, b: int):
    """One light bar color -> RobotPose, RobotStatus, or None (not one of our frames)."""
    def inches(v):
        return v / 255.0 * FIELD_IN

    if r & 0x80 == 0:
        return RobotPose(inches(g), inches(b), (r & 0x7F) / 128.0 * 360.0)
    if r & 0x0F == RESULT_MAGIC:
        return RobotResult(g, b / 20.0 if b else None)
    if r & 0x0F == SETTLE_MAGIC:
        return RobotSettle(g / 20.0 if 0 < g < 255 else None, g == 255, (b - 128) / 4.0 if b else None)
    if r & 0x0F == SETUP_MAGIC:
        return RobotSetup(ALLIANCES.get(g), b - 1 if 1 <= b <= 4 else None)
    if r & 0x0F != STATUS_MAGIC:
        return None
    state = STATES.get((r >> 4) & 0x07, "UNKNOWN")
    if g == 0 and b == 0:
        return RobotStatus(state, None, None)
    return RobotStatus(state, inches(g), inches(b))


# ---- deck -> robot ----------------------------------------------------------------------------

def field_to_touch(x_in: float, y_in: float) -> Tuple[int, int]:
    """Field inches -> raw touchpad point. Field x runs left->right, field y bottom->top.
    (If the robot's "Deck Link Test" shows y mirrored, set Constants.deck.flipTouchY on the robot.)"""
    nx = max(0.0, min(1.0, x_in / FIELD_IN))
    ny = max(0.0, min(1.0, y_in / FIELD_IN))
    return round(nx * (TOUCH_W - 1)), round((1.0 - ny) * (TOUCH_H - 1))


def heading_to_touch(heading_deg: float) -> Tuple[int, int]:
    """Target heading -> finger 2: a point 90% of the way from the touchpad center toward the
    heading direction (the robot reads it with atan2)."""
    h = math.radians(heading_deg)
    nx = 0.5 + 0.45 * math.cos(h)
    ny = 0.5 + 0.45 * math.sin(h)
    return round(nx * (TOUCH_W - 1)), round((1.0 - ny) * (TOUCH_H - 1))


def command_to_touch(cmd: int) -> Tuple[int, int]:
    """A Deck button -> finger 2 point (x = button, y = middle). The robot reads it back with
    round((x + 1) / 2 * CMD_LEVELS)."""
    return round(cmd / CMD_LEVELS * (TOUCH_W - 1)), (TOUCH_H - 1) // 2


def route_buttons(v: int) -> Tuple[int, bool, bool]:
    """Route choice v (0..23) -> (DS4 hat value, Share, Options). L3 + R3 go with it."""
    return ROUTE_HAT[v % 6], bool((v // 6) & 1), bool((v // 12) & 1)


def ds4_touch_bytes(finger: Optional[Tuple[int, int]], touch_id: int) -> bytes:
    """One DualShock 4 touch point (4 bytes): bit 7 of byte 0 set = NOT touching, bits 0..6 =
    touch id, then 12-bit x and 12-bit y."""
    if finger is None:
        return bytes([0x80 | (touch_id & 0x7F), 0, 0, 0])
    x, y = finger
    return bytes([touch_id & 0x7F, x & 0xFF, ((x >> 8) & 0x0F) | ((y & 0x0F) << 4), (y >> 4) & 0xFF])


class RobotLink:
    def __init__(self):
        self._lock = threading.Lock()
        self.pose: Optional[RobotPose] = None
        self.status: Optional[RobotStatus] = None
        self.last_status_time = 0.0
        self._target: Optional[Tuple[float, float, Optional[float]]] = None
        self._touch_id = 0
        self._target_time = 0.0
        self.frames = 0
        self.setup: Optional[RobotSetup] = None
        self.result: Optional[RobotResult] = None
        self.settle: Optional[RobotSettle] = None
        self._via: Optional[int] = None  # route choice sent with the current tap
        self._command: Optional[Tuple[int, float]] = None  # (button, time sent)

    def on_output_report(self, report: bytes):
        rgb = lightbar_from_output_report(report)
        if rgb is None:
            return
        frame = decode_frame(*rgb)
        with self._lock:
            if isinstance(frame, RobotStatus):
                self.status = frame
                self.last_status_time = time.monotonic()
                if frame.state == "DRIVING":
                    # The robot clears these when a drive starts: drop any from the last drive.
                    self.result = None
                    self.settle = None
                self.frames += 1
                if (frame.state == "CANCELLED" and self._target is not None
                        and self.last_status_time - self._target_time > CANCEL_GRACE):
                    self._target = None
                if (frame.state == "SETUP" and self._target is not None and frame.target_x is not None
                        and math.hypot(frame.target_x - self._target[0],
                                       frame.target_y - self._target[1]) < SETUP_ACK_IN):
                    self._target = None
            elif isinstance(frame, RobotResult):
                self.result = frame
            elif isinstance(frame, RobotSettle):
                self.settle = frame
            elif isinstance(frame, RobotSetup):
                self.setup = frame
                if self._command is not None and self._command_done(frame):
                    self._command = None
            elif isinstance(frame, RobotPose) and self._connected():
                self.pose = frame
                self.frames += 1

    def _command_done(self, s: RobotSetup) -> bool:
        cmd = self._command[0]
        if cmd == CMD_RED:
            return s.alliance == "RED"
        if cmd == CMD_BLUE:
            return s.alliance == "BLUE"
        return s.corner == cmd - CMD_CORNER0

    def send_alliance(self, alliance: str):
        self._send_command(CMD_RED if alliance.upper() == "RED" else CMD_BLUE)

    def send_corner(self, corner: int):
        if 0 <= corner <= 3:
            self._send_command(CMD_CORNER0 + corner)

    def _send_command(self, cmd: int):
        with self._lock:
            self._target = None  # a button is finger 2 alone
            self._command = (cmd, time.monotonic())
            self._touch_id = (self._touch_id + 1) & 0x7F

    def _active_command(self) -> Optional[int]:
        if self._command is None:
            return None
        if time.monotonic() - self._command[1] > CMD_TIMEOUT:
            self._command = None  # the robot didn't take it: let go
            return None
        return self._command[0]

    def _connected(self) -> bool:
        # Without recent status frames, the color is the Driver Station's own, not ours.
        return time.monotonic() - self.last_status_time < LINK_TIMEOUT

    def connected(self) -> bool:
        with self._lock:
            return self._connected()

    def set_target(self, x_in: float, y_in: float, heading_deg: Optional[float] = None,
                   via: Optional[int] = None):
        with self._lock:
            self._via = via if via is not None and 0 <= via <= ROUTE_MAX else None
            self._target = (float(x_in), float(y_in), None if heading_deg is None else float(heading_deg))
            self._touch_id = (self._touch_id + 1) & 0x7F
            self._target_time = time.monotonic()
            self._command = None

    def route_buttons(self) -> Optional[Tuple[int, bool, bool]]:
        """(hat, share, options) to send with L3 + R3 right now, or None. Held for ROUTE_HOLD
        after a tap, or until the robot reports it's driving to it."""
        with self._lock:
            if self._via is None or self._target is None:
                return None
            age = time.monotonic() - self._target_time
            s = self.status
            started = (s is not None and s.state in ("DRIVING", "ARRIVED") and s.target_x is not None
                       and self.last_status_time > self._target_time + 0.1
                       and math.hypot(s.target_x - self._target[0], s.target_y - self._target[1]) < 3)
            if age > ROUTE_HOLD or started:
                self._via = None
                return None
            return route_buttons(self._via)

    def clear_target(self):
        with self._lock:
            self._target = None

    def touch_fingers(self):
        """(finger1, finger2, touch_id): fingers are None (up) or raw (x, y). Finger 1 stays
        down while the target is active; lifting it cancels on the robot."""
        with self._lock:
            if self._target is None:
                cmd = self._active_command()
                return None, (None if cmd is None else command_to_touch(cmd)), self._touch_id
            x, y, h = self._target
            return field_to_touch(x, y), (None if h is None else heading_to_touch(h)), self._touch_id

    def snapshot(self) -> dict:
        """For the map on the Deck screen."""
        with self._lock:
            connected = self._connected()
            return {
                "connected": connected,
                "pose": None if not (connected and self.pose) else
                {"x": round(self.pose.x, 1), "y": round(self.pose.y, 1),
                 "heading": round(self.pose.heading_deg, 1)},
                "state": self.status.state if connected and self.status else None,
                "robot_target": None if not (connected and self.status and self.status.target_x is not None)
                else {"x": round(self.status.target_x, 1), "y": round(self.status.target_y, 1)},
                "alliance": self.setup.alliance if connected and self.setup else None,
                "corner": self.setup.corner if connected and self.setup else None,
                "pending": self._command[0] if self._command else None,
                "result": None if not (connected and self.result) else
                {"via": self.result.via, "seconds": self.result.seconds},
                "settle": None if not (connected and self.settle) else
                {"seconds": self.settle.seconds, "failed": self.settle.failed, "miss": self.settle.miss},
                "target": None if self._target is None else
                {"x": self._target[0], "y": self._target[1], "heading": self._target[2]},
            }


# ---- self test: python3 -m sdcd.ftc -----------------------------------------------------------
if __name__ == "__main__":
    def encode_pose(x, y, h_deg):  # must match DeckLink.encodePose on the robot
        h = round((h_deg % 360) / 360 * 128) & 0x7F
        return h, round(x / FIELD_IN * 255), round(y / FIELD_IN * 255)

    p = decode_frame(*encode_pose(36, 108, 90))
    assert isinstance(p, RobotPose) and abs(p.x - 36) < 0.6 and abs(p.y - 108) < 0.6 and abs(p.heading_deg - 90) < 3, p
    s = decode_frame(0x80 | (1 << 4) | STATUS_MAGIC, 128, 64)
    assert isinstance(s, RobotStatus) and s.state == "DRIVING", s
    assert decode_frame(0x80, 0, 255) is None
    assert lightbar_from_output_report(bytes([0x05, 0x07, 0x04, 0, 0, 0, 10, 20, 30, 0, 0])) == (10, 20, 30)
    assert field_to_touch(0, 144) == (0, 0) and field_to_touch(144, 0) == (TOUCH_W - 1, TOUCH_H - 1)
    assert ds4_touch_bytes((1919, 942), 5) == bytes([5, 0x7F, 0xE7, 0x3A])

    link = RobotLink()
    link.on_output_report(bytes([0x05, 0x02, 4, 0, 0, 0, *encode_pose(10, 10, 0), 0, 0]))
    assert link.snapshot()["pose"] is None          # no status frame yet: ignored
    link.on_output_report(bytes([0x05, 0x02, 4, 0, 0, 0, 0x80 | STATUS_MAGIC, 0, 0, 0, 0]))
    link.on_output_report(bytes([0x05, 0x02, 4, 0, 0, 0, *encode_pose(10, 10, 0), 0, 0]))
    snap = link.snapshot()
    assert snap["connected"] and snap["state"] == "MANUAL" and abs(snap["pose"]["x"] - 10) < 0.6, snap
    link.set_target(72, 72, 90)
    f1, f2, _ = link.touch_fingers()
    assert f1 == field_to_touch(72, 72) and f2 is not None
    link.clear_target()
    assert link.touch_fingers()[:2] == (None, None)

    # SETUP: the tap stays down until the robot reports that start position back
    link.set_target(30, 40)
    link.on_output_report(bytes([0x05, 0x02, 4, 0, 0, 0, 0x80 | (4 << 4) | STATUS_MAGIC, 0, 0, 0, 0]))
    assert link.touch_fingers()[0] is not None
    link.on_output_report(bytes([0x05, 0x02, 4, 0, 0, 0, 0x80 | (4 << 4) | STATUS_MAGIC,
                                 round(30 / FIELD_IN * 255), round(40 / FIELD_IN * 255), 0, 0]))
    assert link.touch_fingers()[0] is None and link.snapshot()["state"] == "SETUP"

    # Buttons: finger 2 alone until the robot's SETUP INFO frame shows it
    link.send_alliance("BLUE")
    f1, f2, _ = link.touch_fingers()
    assert f1 is None and f2 == command_to_touch(CMD_BLUE)
    assert round((f2[0] / (TOUCH_W - 1) * 2 - 1 + 1) / 2 * CMD_LEVELS) == CMD_BLUE  # robot decode
    link.on_output_report(bytes([0x05, 0x02, 4, 0, 0, 0, 0x80 | SETUP_MAGIC, 2, 0, 0, 0]))
    assert link.touch_fingers()[1] is None and link.snapshot()["alliance"] == "BLUE"
    link.send_corner(2)
    assert link.touch_fingers()[1] == command_to_touch(CMD_CORNER0 + 2)
    link.on_output_report(bytes([0x05, 0x02, 4, 0, 0, 0, 0x80 | SETUP_MAGIC, 2, 3, 0, 0]))
    snap = link.snapshot()
    assert link.touch_fingers()[1] is None and snap["corner"] == 2 and snap["pending"] is None, snap
    link.send_corner(1)
    link._command = (link._command[0], time.monotonic() - CMD_TIMEOUT - 0.1)
    assert link.touch_fingers()[1] is None  # timed out

    # Route AI: buttons with the tap, decoded the way DeckLink.readRouteChoice does
    def robot_decode(hat, share, options):
        right = hat in (1, 2, 3); down = hat in (3, 4, 5); left = hat in (5, 6, 7); up = hat in (0, 1, 7)
        assert not up, "never d-pad up"
        h = 2 if right and down else 4 if left and down else 1 if right else 5 if left else 3 if down else 0
        return h + (6 if share else 0) + (12 if options else 0)
    for v in range(ROUTE_MAX + 1):
        assert robot_decode(*route_buttons(v)) == v, v
    link.set_target(100, 30, None, via=7)
    assert link.route_buttons() == route_buttons(7)
    link._target_time -= ROUTE_HOLD + 0.1
    assert link.route_buttons() is None  # let go after a moment
    r = decode_frame(0x80 | RESULT_MAGIC, 7, 47)
    assert isinstance(r, RobotResult) and r.via == 7 and abs(r.seconds - 2.35) < 1e-9, r
    assert decode_frame(0x80 | RESULT_MAGIC, 0, 0).seconds is None
    # SETTLE, encoded like DeckLink.encodeSettle
    st = decode_frame(0x80 | SETTLE_MAGIC, 9, 128 + 7)
    assert isinstance(st, RobotSettle) and abs(st.seconds - 0.45) < 1e-9 and not st.failed and st.miss == 1.75, st
    st = decode_frame(0x80 | SETTLE_MAGIC, 255, 128 - 10)
    assert st.seconds is None and st.failed and st.miss == -2.5, st
    st = decode_frame(0x80 | SETTLE_MAGIC, 0, 0)
    assert st.seconds is None and not st.failed and st.miss is None, st
    link.on_output_report(bytes([0x05, 0x02, 0x04, 0, 0, 0, 0x80 | SETTLE_MAGIC, 9, 130]))
    assert link.settle is not None
    link.on_output_report(bytes([0x05, 0x02, 0x04, 0, 0, 0, 0x80 | (1 << 4) | STATUS_MAGIC, 10, 10]))
    assert link.settle is None and link.result is None  # a new drive: old numbers dropped
    print("ok")
