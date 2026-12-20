"""Emulated controller types."""
from .base import Battery, Encoder, Profile
from .dualsense import DualSense
from .dualshock4 import DualShock4
from .steam import SteamController
from .switch_pro import SwitchPro
from .xbox import Xbox

# FTC Deck Controller: the wired PS4 type only (the other types are in the normal plugin).
PROFILES: dict[str, Profile] = {p.id: p for p in (DualShock4(),)}
DEFAULT_PROFILE = "dualshock4"


def profile_list() -> list[dict]:
    """The types for the frontend. usb: the type also works over a USB cable.
    qam: the type has a ⋯ button the Deck's can be passed on to."""
    return [{"id": p.id, "label": p.label, "usb": bool(p.usb_descriptor), "qam": p.qam_button}
            for p in PROFILES.values()]


def get_profile(profile_id: str) -> Profile:
    return PROFILES.get(profile_id) or PROFILES[DEFAULT_PROFILE]
