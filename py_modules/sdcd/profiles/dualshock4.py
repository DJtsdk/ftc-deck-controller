"""Sony DualShock 4 (v2, CUH-ZCT2) over USB, for the FTC Driver Station.

The FTC SDK only knows PS4 controllers (not PS5), and Android has a PS4 driver but no PS5
one, so this is the type that gets the touchpad and light bar to and from the robot.

The touchpad is NOT the Deck's trackpads here: it carries the FTC robot link's tapped target
(see sdcd/ftc.py), so a thumb on a trackpad can never send the robot anywhere.
"""
import struct
import time

from ..deck import DeckInput
from ..ftc import RobotLink, ds4_touch_bytes
from .base import Battery, Encoder, Profile, hat_direction, stick_unit

REPORT_LEN = 64  # USB input report 0x01 including the report ID

# USB HID descriptor in the layout of a real DS4: report 0x01 = 4 sticks, hat + 14 buttons +
# 6-bit counter, 2 triggers, 54 vendor bytes (timestamp, IMU, battery, touchpad);
# output report 0x05 (rumble + light bar); the feature reports drivers read at startup.
USB_DESCRIPTOR = bytes([
    0x05, 0x01, 0x09, 0x05, 0xA1, 0x01,
    0x85, 0x01,
    0x09, 0x30, 0x09, 0x31, 0x09, 0x32, 0x09, 0x35,
    0x15, 0x00, 0x26, 0xFF, 0x00, 0x75, 0x08, 0x95, 0x04, 0x81, 0x02,
    0x09, 0x39, 0x15, 0x00, 0x25, 0x07, 0x35, 0x00, 0x46, 0x3B, 0x01, 0x65, 0x14,
    0x75, 0x04, 0x95, 0x01, 0x81, 0x42, 0x65, 0x00,
    0x05, 0x09, 0x19, 0x01, 0x29, 0x0E, 0x15, 0x00, 0x25, 0x01, 0x75, 0x01, 0x95, 0x0E, 0x81, 0x02,
    0x06, 0x00, 0xFF, 0x09, 0x20, 0x75, 0x06, 0x95, 0x01, 0x15, 0x00, 0x25, 0x3F, 0x81, 0x02,
    0x05, 0x01, 0x09, 0x33, 0x09, 0x34, 0x15, 0x00, 0x26, 0xFF, 0x00, 0x75, 0x08, 0x95, 0x02, 0x81, 0x02,
    0x06, 0x00, 0xFF, 0x09, 0x21, 0x95, 0x36, 0x81, 0x02,
    0x85, 0x05, 0x09, 0x22, 0x95, 0x1F, 0x91, 0x02,   # output 0x05, 31 bytes
    0x85, 0x02, 0x09, 0x24, 0x95, 0x24, 0xB1, 0x02,   # feature 0x02 calibration, 36 bytes
    0x85, 0x12, 0x09, 0x25, 0x95, 0x0F, 0xB1, 0x02,   # feature 0x12 pairing info, 15 bytes
    0x85, 0x81, 0x09, 0x26, 0x95, 0x06, 0xB1, 0x02,   # feature 0x81 MAC address, 6 bytes
    0x85, 0xA3, 0x09, 0x27, 0x95, 0x30, 0xB1, 0x02,   # feature 0xA3 firmware info, 48 bytes
    0xC0,
])

# Same calibration scheme as the DualSense type (the Linux/Android drivers use the same math
# for both): gyro passes through 1:1, accel at half scale.
GYRO_PLUS, GYRO_SPEED, ACCEL_PLUS = 8847, 540, 8192


def _stick(x: int, y: int) -> tuple[int, int]:
    fx, fy = stick_unit(x, y)
    return (max(0, min(255, round(128 + fx * 127.5))),
            max(0, min(255, round(128 - fy * 127.5))))


class DualShock4Encoder(Encoder):
    def __init__(self):
        self.counter = 0
        self.touch_counter = 0
        self.robot: RobotLink | None = None  # set by the daemon

    def encode(self, d: DeckInput | None, battery: Battery) -> bytes:
        r = bytearray(REPORT_LEN)
        r[0] = 0x01
        r[1:5] = bytes([128, 128, 128, 128])
        r[5] = 0x08  # hat neutral
        r[7] = (self.counter << 2) & 0xFC
        self.counter = (self.counter + 1) & 0x3F
        struct.pack_into("<H", r, 10, int(time.monotonic() * 187500) & 0xFFFF)  # 5.33 us units
        r[12] = 0x20  # temperature
        r[30] = 0x10 | min(11, battery.percent // 10 + (1 if battery.charging else 0))  # cable in

        if d is not None:
            r[1], r[2] = _stick(d.lx, d.ly)
            r[3], r[4] = _stick(d.rx, d.ry)
            hat = hat_direction(d)
            r[5] = ((8 if hat is None else hat)
                    | (0x10 if d.x else 0) | (0x20 if d.a else 0)
                    | (0x40 if d.b else 0) | (0x80 if d.y else 0))
            r[8], r[9] = min(255, d.lt >> 7), min(255, d.rt >> 7)
            r[6] = ((0x01 if d.l1 else 0) | (0x02 if d.r1 else 0)
                    | (0x04 if d.l2 or r[8] > 30 else 0) | (0x08 if d.r2 or r[9] > 30 else 0)
                    | (0x10 if d.view else 0) | (0x20 if d.menu else 0)
                    | (0x40 if d.l3 else 0) | (0x80 if d.r3 else 0))
            r[7] |= ((0x01 if d.steam else 0)
                     | (0x02 if d.lpad_click or d.rpad_click else 0))
            # Deck axes -> PS axes: (x, z, -y), same as the DualSense type
            struct.pack_into("<3h", r, 13, d.gx, d.gz, max(-32768, min(32767, -d.gy)))
            struct.pack_into("<3h", r, 19, d.ax // 2, d.az // 2, max(-32768, min(32767, -d.ay // 2)))

        # Route AI choice, sent with a tap: L3 + R3 + hat/Share/Options (see sdcd/ftc.py).
        route = self.robot.route_buttons() if self.robot else None
        if route is not None:
            hat, share, options = route
            r[5] = (r[5] & 0xF0) | hat
            r[6] = (r[6] & ~0x30 & 0xFF) | 0x40 | 0x80 | (0x10 if share else 0) | (0x20 if options else 0)

        # Touchpad: the robot link only.
        f1, f2, touch_id = self.robot.touch_fingers() if self.robot else (None, None, 0)
        r[33] = 1
        r[34] = self.touch_counter
        self.touch_counter = (self.touch_counter + 1) & 0xFF
        r[35:39] = ds4_touch_bytes(f1, touch_id * 2)
        r[39:43] = ds4_touch_bytes(f2, touch_id * 2 + 1)
        return bytes(r)


class DualShock4(Profile):
    id = "dualshock4"
    label = "PS4 (wired, FTC robot)"
    vendor_id = 0x054C
    product_id = 0x09CC
    bt_name = "Wireless Controller"
    service_name = "Wireless Controller"
    provider = "Sony Interactive Entertainment"
    descriptor = USB_DESCRIPTOR
    usb_descriptor = USB_DESCRIPTOR
    bluetooth = False  # wired only
    feature_ids = (0x02, 0x12, 0x81, 0xA3)
    report_interval = 0.008

    def new_encoder(self) -> Encoder:
        return DualShock4Encoder()

    def feature_report(self, report_id: int, mac: bytes) -> bytes | None:
        if report_id == 0x02:
            r = bytearray(37)
            r[0] = 0x02
            for axis in range(3):  # USB layout: plus/minus per axis
                struct.pack_into("<hh", r, 7 + axis * 4, GYRO_PLUS, -GYRO_PLUS)
            struct.pack_into("<hh", r, 19, GYRO_SPEED, GYRO_SPEED)
            for axis in range(3):
                struct.pack_into("<hh", r, 23 + axis * 4, ACCEL_PLUS, -ACCEL_PLUS)
        elif report_id == 0x12:
            r = bytearray(16)
            r[0] = 0x12
            r[1:7] = mac[::-1]
            r[7:10] = bytes([0x08, 0x25, 0x00])
        elif report_id == 0x81:
            r = bytearray(7)
            r[0] = 0x81
            r[1:7] = mac[::-1]
        elif report_id == 0xA3:
            r = bytearray(49)
            r[0] = 0xA3
            r[1:12] = b"Sep 21 2018"
            r[17:25] = b"04:50:51"
            struct.pack_into("<H", r, 35, 0x0100)  # hardware version
            struct.pack_into("<H", r, 41, 0x8030)  # firmware version
        else:
            return None
        return bytes(r)

    def combined_feature_report(self, mac: bytes) -> bytes:
        """One 64-byte answer for every feature report, for kernels that can only give one
        (see usb.VALVE_WRITE_GET_REPORT). The DS4 reports don't overlap:
          0x02 calibration: bytes 1..34 (gyro bias 1..6 = 0, then plus/minus, speed, accel)
          0x81 / 0x12 MAC:  bytes 1..6 -> 00:00:00:00:00:00 (same zero bytes as the bias)
          0xA3 firmware:    hardware version at 35, firmware version at 41
        The drivers ask for 37 / 7 / 16 / 49 bytes and get that much of this. Byte 0 is the
        report ID; Linux's older hid-sony driver doesn't check it."""
        r = bytearray(64)
        r[0:37] = self.feature_report(0x02, bytes(6))
        a3 = self.feature_report(0xA3, bytes(6))
        r[35:43] = a3[35:43]
        return bytes(r)

    def usb_report(self, report: bytes) -> bytes:
        return report  # encode() already builds the USB report

    def parse_usb_rumble(self, msg: bytes) -> tuple[int, int, float | None] | None:
        # 05 <flags> 04 00 <weak/right> <strong/left> <R> <G> <B> ...; flags bit 0 = rumble valid
        if len(msg) < 6 or msg[0] != 0x05 or not msg[1] & 0x01:
            return None
        return msg[5], msg[4], None
