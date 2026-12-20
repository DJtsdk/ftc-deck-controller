const manifest = {"name":"FTC Deck Controller"};
const API_VERSION = 2;
const internalAPIConnection = window.__DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit;
if (!internalAPIConnection) {
    throw new Error('[@decky/api]: Failed to connect to the loader as as the loader API was not initialized. This is likely a bug in Decky Loader.');
}
let api;
try {
    api = internalAPIConnection.connect(API_VERSION, manifest.name);
}
catch {
    api = internalAPIConnection.connect(1, manifest.name);
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version 1. Some features may not work.`);
}
if (api._version != API_VERSION) {
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version ${api._version}. Some features may not work.`);
}
const callable = api.callable;
const addEventListener = api.addEventListener;
const removeEventListener = api.removeEventListener;
const routerHook = api.routerHook;
const toaster = api.toaster;
const definePlugin = (fn) => {
    return (...args) => {
        return fn(...args);
    };
};

var DefaultContext = {
  color: undefined,
  size: undefined,
  className: undefined,
  style: undefined,
  attr: undefined
};
var IconContext = SP_REACT.createContext && /*#__PURE__*/SP_REACT.createContext(DefaultContext);

var _excluded = ["attr", "size", "title"];
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), true).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: true, configurable: true, writable: true }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function Tree2Element(tree) {
  return tree && tree.map((node, i) => /*#__PURE__*/SP_REACT.createElement(node.tag, _objectSpread({
    key: i
  }, node.attr), Tree2Element(node.child)));
}
function GenIcon(data) {
  return props => /*#__PURE__*/SP_REACT.createElement(IconBase, _extends({
    attr: _objectSpread({}, data.attr)
  }, props), Tree2Element(data.child));
}
function IconBase(props) {
  var elem = conf => {
    var attr = props.attr,
      size = props.size,
      title = props.title,
      svgProps = _objectWithoutProperties(props, _excluded);
    var computedSize = size || conf.size || "1em";
    var className;
    if (conf.className) className = conf.className;
    if (props.className) className = (className ? className + " " : "") + props.className;
    return /*#__PURE__*/SP_REACT.createElement("svg", _extends({
      stroke: "currentColor",
      fill: "currentColor",
      strokeWidth: "0"
    }, conf.attr, attr, svgProps, {
      className: className,
      style: _objectSpread(_objectSpread({
        color: props.color || conf.color
      }, conf.style), props.style),
      height: computedSize,
      width: computedSize,
      xmlns: "http://www.w3.org/2000/svg"
    }), title && /*#__PURE__*/SP_REACT.createElement("title", null, title), props.children);
  };
  return IconContext !== undefined ? /*#__PURE__*/SP_REACT.createElement(IconContext.Consumer, null, conf => elem(conf)) : elem(DefaultContext);
}

// THIS FILE IS AUTO GENERATED
function FaGamepad (props) {
  return GenIcon({"attr":{"viewBox":"0 0 640 512"},"child":[{"tag":"path","attr":{"d":"M480.07 96H160a160 160 0 1 0 114.24 272h91.52A160 160 0 1 0 480.07 96zM248 268a12 12 0 0 1-12 12h-52v52a12 12 0 0 1-12 12h-24a12 12 0 0 1-12-12v-52H84a12 12 0 0 1-12-12v-24a12 12 0 0 1 12-12h52v-52a12 12 0 0 1 12-12h24a12 12 0 0 1 12 12v52h52a12 12 0 0 1 12 12zm216 76a40 40 0 1 1 40-40 40 40 0 0 1-40 40zm64-96a40 40 0 1 1 40-40 40 40 0 0 1-40 40z"},"child":[]}]})(props);
}

const getState$1 = callable("get_state");
const toggleScreen$1 = callable("toggle_screen");
let savedBrightness = null;
let lastBrightness = 1;
const brightnessListener = SteamClient.System.Display.RegisterForBrightnessChanges((b) => {
    if (savedBrightness === null)
        lastBrightness = b.flBrightness;
});
function dim() {
    if (savedBrightness !== null)
        return;
    savedBrightness = lastBrightness;
    SteamClient.System.Display.SetBrightness(0);
}
function undim() {
    if (savedBrightness === null)
        return;
    SteamClient.System.Display.SetBrightness(savedBrightness);
    savedBrightness = null;
}
/** Call when the plugin unloads. */
function disposeBlanker() {
    undim();
    brightnessListener.unregister();
}
function ScreenBlanker() {
    const [blank, setBlank] = SP_REACT.useState(false);
    SP_REACT.useEffect(() => {
        const apply = (s) => setBlank(s.state === "connected" && s.screen_off);
        getState$1().then(apply);
        const listener = addEventListener("state", apply);
        return () => {
            removeEventListener("state", listener);
        };
    }, []);
    SP_REACT.useEffect(() => {
        if (blank)
            dim();
        else
            undim();
    }, [blank]);
    if (!blank)
        return null;
    return (SP_JSX.jsx("div", { onClick: () => toggleScreen$1(), style: {
            position: "fixed",
            inset: 0,
            zIndex: 100000,
            background: "#000",
            cursor: "none",
        } }));
}

// ---- FTC robot map (PS4 type): shows the robot from the light bar link, tap to send it -----
// Field: Pedro coordinates, 0..144 in, x right / y up at rotation 0. See steamdeck/README.md.
const setTargetCall = callable("set_target");
const clearTargetCall = callable("clear_target");
const MAP_ROT_KEY = "ftc-deck-controller.mapRotation";
const FIELD = 144;
const ROBOT_SIZE = 18;
const HEADING_DRAG = 6; // inches of drag before a drag sets the heading
const STATE_COLORS = { MANUAL: "#4aa3ff", DRIVING: "#ffb020", ARRIVED: "#3ddc84", CANCELLED: "#ff5c5c" };

function mapRotate(dx, dy, deg) {
    const r = (deg * Math.PI) / 180;
    return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)];
}
// field (x, y) -> svg (u, v), and back
function fieldToSvg(x, y, rot) {
    const [rx, ry] = mapRotate(x - FIELD / 2, y - FIELD / 2, rot);
    return [FIELD / 2 + rx, FIELD / 2 - ry];
}
function svgToField(u, v, rot) {
    const [x, y] = mapRotate(u - FIELD / 2, FIELD / 2 - v, -rot);
    return [FIELD / 2 + x, FIELD / 2 + y];
}

function FieldMap() {
    const h = SP_REACT.createElement;
    const [plugin, setPlugin] = SP_REACT.useState(null);
    const [robot, setRobot] = SP_REACT.useState(null);
    const [rot, setRot] = SP_REACT.useState(() => Number(localStorage.getItem(MAP_ROT_KEY) || 0) % 360);
    const [drag, setDrag] = SP_REACT.useState(null); // {x, y, heading|null} in field units
    const svgRef = SP_REACT.useRef(null);

    SP_REACT.useEffect(() => {
        getState$1().then(setPlugin);
        const a = addEventListener("state", setPlugin);
        const b = addEventListener("robot", setRobot);
        return () => {
            removeEventListener("state", a);
            removeEventListener("robot", b);
        };
    }, []);

    const show = plugin && plugin.state === "connected" && !plugin.screen_off
        && plugin.options && plugin.options.robot_map && plugin.options.profile === "dualshock4";
    if (!show)
        return null;

    const toField = (e) => {
        const box = svgRef.current.getBoundingClientRect();
        const u = ((e.clientX - box.left) / box.width) * FIELD;
        const v = ((e.clientY - box.top) / box.height) * FIELD;
        const [x, y] = svgToField(u, v, rot);
        return [Math.max(0, Math.min(FIELD, x)), Math.max(0, Math.min(FIELD, y))];
    };
    const onDown = (e) => {
        e.preventDefault();
        if (e.currentTarget.setPointerCapture)
            e.currentTarget.setPointerCapture(e.pointerId);
        const [x, y] = toField(e);
        setDrag({ x, y, heading: null });
    };
    const onMove = (e) => {
        if (!drag)
            return;
        const [x, y] = toField(e);
        const dx = x - drag.x, dy = y - drag.y;
        const heading = Math.hypot(dx, dy) > HEADING_DRAG ? (Math.atan2(dy, dx) * 180) / Math.PI : null;
        setDrag({ ...drag, heading });
    };
    const onUp = () => {
        if (!drag)
            return;
        setTargetCall(drag.x, drag.y, drag.heading);
        setDrag(null);
    };
    const rotate = () => {
        const next = (rot + 90) % 360;
        localStorage.setItem(MAP_ROT_KEY, String(next));
        setRot(next);
    };

    const connected = robot && robot.connected;
    const pose = robot && robot.pose;
    const state = robot && robot.state;
    const color = STATE_COLORS[state] || "#4aa3ff";
    const target = drag || (robot && robot.target);

    // field drawing
    const parts = [h("rect", { key: "bg", x: 0, y: 0, width: FIELD, height: FIELD, fill: "#2b2f36" })];
    for (let i = 1; i < 6; i++) {
        const [u1, v1] = fieldToSvg(i * 24, 0, rot), [u2, v2] = fieldToSvg(i * 24, FIELD, rot);
        const [u3, v3] = fieldToSvg(0, i * 24, rot), [u4, v4] = fieldToSvg(FIELD, i * 24, rot);
        parts.push(h("line", { key: "gx" + i, x1: u1, y1: v1, x2: u2, y2: v2, stroke: "#454b55", strokeWidth: 0.5 }));
        parts.push(h("line", { key: "gy" + i, x1: u3, y1: v3, x2: u4, y2: v4, stroke: "#454b55", strokeWidth: 0.5 }));
    }
    const [ou, ov] = fieldToSvg(0, 0, rot);
    parts.push(h("circle", { key: "origin", cx: ou, cy: ov, r: 2.5, fill: "#888" }));
    const [xu, xv] = fieldToSvg(14, 0, rot);
    parts.push(h("line", { key: "xaxis", x1: ou, y1: ov, x2: xu, y2: xv, stroke: "#888", strokeWidth: 0.8 }));
    parts.push(h("rect", { key: "border", x: 0.5, y: 0.5, width: FIELD - 1, height: FIELD - 1, fill: "none", stroke: "#9aa3ad", strokeWidth: 1 }));

    if (target) {
        const [tu, tv] = fieldToSvg(target.x, target.y, rot);
        if (pose) {
            const [pu, pv] = fieldToSvg(pose.x, pose.y, rot);
            parts.push(h("line", { key: "path", x1: pu, y1: pv, x2: tu, y2: tv, stroke: "#ffb020", strokeWidth: 0.8, strokeDasharray: "3 2" }));
        }
        parts.push(h("circle", { key: "tgt", cx: tu, cy: tv, r: 4, fill: "none", stroke: "#ffb020", strokeWidth: 1.2 }));
        parts.push(h("circle", { key: "tgtdot", cx: tu, cy: tv, r: 1, fill: "#ffb020" }));
        if (target.heading !== null && target.heading !== undefined) {
            const a = ((target.heading + rot) * Math.PI) / 180;
            parts.push(h("line", { key: "tgth", x1: tu, y1: tv, x2: tu + 9 * Math.cos(a), y2: tv - 9 * Math.sin(a), stroke: "#ffb020", strokeWidth: 1.5 }));
        }
    }
    if (connected && robot.robot_target && !drag) {
        const [ru, rv] = fieldToSvg(robot.robot_target.x, robot.robot_target.y, rot);
        parts.push(h("circle", { key: "rtgt", cx: ru, cy: rv, r: 6, fill: "none", stroke: "#3ddc84", strokeWidth: 0.6, strokeDasharray: "2 1.5" }));
    }
    if (pose) {
        const [pu, pv] = fieldToSvg(pose.x, pose.y, rot);
        const s = ROBOT_SIZE / 2;
        parts.push(h("g", { key: "robot", transform: `translate(${pu} ${pv}) rotate(${-(pose.heading + rot)})`, opacity: connected ? 1 : 0.4 },
            h("rect", { x: -s, y: -s, width: ROBOT_SIZE, height: ROBOT_SIZE, rx: 1.5, fill: color, fillOpacity: 0.35, stroke: color, strokeWidth: 1.2 }),
            h("polygon", { points: `${s},0 ${s - 6},-4 ${s - 6},4`, fill: color })));
    }

    const panelButton = (label, onClick, bg) => h("div", {
        onClick, style: {
            padding: "18px 12px", margin: "10px 0", borderRadius: 10, background: bg || "#3d4450",
            color: "#fff", fontSize: 22, fontWeight: 700, textAlign: "center", userSelect: "none",
        },
    }, label);

    const line = (label, value) => h("div", { style: { fontSize: 18, margin: "4px 0", color: "#c7ccd4" } },
        h("span", { style: { color: "#8b929c" } }, label + "  "), value);

    return h("div", { style: { position: "fixed", inset: 0, zIndex: 99999, background: "#14171c", display: "flex", alignItems: "center", fontFamily: "sans-serif" } },
        h("div", { style: { height: "100vh", aspectRatio: "1 / 1", maxWidth: "64vw", display: "flex", alignItems: "center", justifyContent: "center", padding: 12, boxSizing: "border-box" } },
            h("svg", {
                ref: svgRef, viewBox: `0 0 ${FIELD} ${FIELD}`, style: { width: "100%", height: "100%", touchAction: "none" },
                onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: () => setDrag(null),
            }, parts),
            !connected && h("div", { style: { position: "absolute", left: 0, width: "64vw", textAlign: "center", color: "#ff8080", fontSize: 22, pointerEvents: "none" } },
                "No robot link", h("br"), h("span", { style: { fontSize: 16, color: "#c7ccd4" } }, "Start Swerve TeleOp or Deck Link Test on the robot"))),
        h("div", { style: { flex: 1, padding: "16px 22px", boxSizing: "border-box", height: "100vh", display: "flex", flexDirection: "column", justifyContent: "center" } },
            h("div", { style: { fontSize: 26, fontWeight: 700, color: connected ? color : "#ff8080", marginBottom: 8 } },
                connected ? (state || "CONNECTED") : "NOT CONNECTED"),
            line("Robot", pose ? `(${pose.x.toFixed(0)}, ${pose.y.toFixed(0)}) ${pose.heading.toFixed(0)}°` : "-"),
            line("Target", target ? `(${target.x.toFixed(0)}, ${target.y.toFixed(0)})${target.heading != null ? " " + target.heading.toFixed(0) + "°" : ""}` : "-"),
            h("div", { style: { fontSize: 15, color: "#8b929c", margin: "10px 0 6px" } }, "Tap = drive there. Drag = drive there and face that way. Any stick = driver takes over."),
            panelButton("STOP", () => clearTargetCall(), "#c62828"),
            panelButton(`Rotate map (${rot}°)`, rotate),
            panelButton("Screen off", () => toggleScreen$1())));
}

// ---- FTC Deck Controller: updates from GitHub releases, in Game Mode --------------------------
const checkUpdateCall = callable("check_update");
const installUpdateCall = callable("install_update");
function FtcUpdateSection() {
    const [version, setVersion] = SP_REACT.useState("");
    const [info, setInfo] = SP_REACT.useState(null);
    const [busy, setBusy] = SP_REACT.useState(false);
    SP_REACT.useEffect(() => {
        getVersion().then(setVersion);
    }, []);
    const check = async () => {
        setBusy(true);
        try {
            setInfo(await checkUpdateCall());
        }
        catch (e) {
            setInfo({ error: String(e) });
        }
        setBusy(false);
    };
    const install = async () => {
        setBusy(true);
        const r = await installUpdateCall();
        if (r && r.installed) {
            toaster.toast({ title: "FTC Deck Controller", body: `Updated to ${r.installed}. Decky is restarting...` });
            setInfo({ ...info, available: false, installing: true });
        }
        else {
            setInfo({ ...info, error: (r && r.error) || "update failed" });
            setBusy(false);
        }
    };
    const rows = [
        SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: "Version", children: version }) }, "v"),
        SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", disabled: busy, onClick: check, children: busy && !info ? "Checking..." : "Check for updates" }) }, "c"),
    ];
    if (info && info.error)
        rows.push(SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: "Couldn't update", description: info.error }) }, "e"));
    else if (info && info.installing)
        rows.push(SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { description: "Installed. Decky is restarting..." }) }, "i"));
    else if (info && info.available)
        rows.push(SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", disabled: busy, onClick: install, description: info.notes || undefined, children: `Install version ${info.latest}` }) }, "u"));
    else if (info)
        rows.push(SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { description: `Up to date (latest is ${info.latest || "?"}).` }) }, "ok"));
    return SP_JSX.jsx(DFL.PanelSection, { title: "Updates", children: rows });
}

// Keeps the Deck from going to sleep while it's a controller. The controller is grabbed, so
// Steam never sees any input and its sleep timer runs out mid game. Blocking sleep at the
// system level isn't enough: Steam then gets stuck on its sleep animation. So the sleep
// timers are set to "never" while connected and put back afterwards.
//
// The timers are fields 24003 (on battery) and 24004 (plugged in), in seconds, of the
// settings Steam hands out with RegisterForSettingsArrayChanges and takes with SetSetting
// (same fields DeckyInhibitScreenSaver uses). 0 means never.
const BATTERY = 24003;
const PLUGGED = 24004;
// The user's own timers while we hold them at 0, so a crash or a restart doesn't leave the
// Deck never sleeping.
const BACKUP_KEY = "ftc-deck-controller.sleepTimers";
function varint(n) {
    const out = [];
    do {
        let b = n & 0x7f;
        n = Math.floor(n / 128);
        if (n)
            b |= 0x80;
        out.push(b);
    } while (n);
    return out;
}
function readTimers() {
    return new Promise((resolve) => {
        // Steam may call back before Register returns, so don't touch the handle in there.
        let done = false;
        const finish = (t) => {
            if (done)
                return;
            done = true;
            setTimeout(() => handle.unregister(), 0);
            resolve(t);
        };
        setTimeout(() => finish(null), 3000);
        const handle = SteamClient.Settings.RegisterForSettingsArrayChanges((buf) => {
            if (done)
                return;
            const b = new Uint8Array(buf);
            const found = {};
            let i = 0;
            const read = () => {
                let r = 0, shift = 0, x;
                do {
                    x = b[i++];
                    r += (x & 0x7f) * 2 ** shift;
                    shift += 7;
                } while (x & 0x80);
                return r;
            };
            while (i < b.length) {
                const key = read(), field = Math.floor(key / 8), wire = key % 8;
                if (wire === 0) {
                    const v = read();
                    if (field === BATTERY || field === PLUGGED)
                        found[field] = v;
                }
                else if (wire === 1)
                    i += 8;
                else if (wire === 2) {
                    const len = read(); // not i += read(): that adds to i from before the read
                    i += len;
                }
                else if (wire === 5)
                    i += 4;
                else
                    break;
            }
            finish(BATTERY in found && PLUGGED in found
                ? { battery: found[BATTERY], plugged: found[PLUGGED] } : null);
        });
    });
}
async function writeTimers(t) {
    const bytes = [...varint(BATTERY << 3), ...varint(t.battery),
        ...varint(PLUGGED << 3), ...varint(t.plugged)];
    await SteamClient.Settings.SetSetting(btoa(String.fromCharCode(...bytes)));
}
function loadBackup() {
    try {
        return JSON.parse(localStorage.getItem(BACKUP_KEY) || "null");
    }
    catch {
        return null;
    }
}
let busy = Promise.resolve();
// Hold the sleep timers at "never" (on) or give the user's back (off). Safe to call often.
function keepAwake(on) {
    busy = busy.then(async () => {
        const backup = loadBackup();
        if (on && !backup) {
            const timers = await readTimers();
            if (!timers || (timers.battery === 0 && timers.plugged === 0))
                return;
            localStorage.setItem(BACKUP_KEY, JSON.stringify(timers));
            await writeTimers({ battery: 0, plugged: 0 });
        }
        else if (!on && backup) {
            await writeTimers(backup);
            localStorage.removeItem(BACKUP_KEY);
        }
    }).catch((e) => console.error("FTC Deck Controller: sleep timers", e));
}

const getState = callable("get_state");
const setEnabled = callable("set_enabled");
const pair = callable("pair");
const connect = callable("connect");
const forget = callable("forget");
const toggleScreen = callable("toggle_screen");
const setOption = callable("set_option");
const setUsbMode = callable("set_usb_mode");
const getVersion = callable("get_version");
const LATEST_RELEASE = "https://api.github.com/repos/jmedina21/deck-as-controller/releases/latest";
/** Compares dotted versions like "0.4.0": negative if a is older than b. */
function compareVersions(a, b) {
    const pa = a.split(".").map((n) => parseInt(n, 10) || 0);
    const pb = b.split(".").map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
        const d = (pa[i] ?? 0) - (pb[i] ?? 0);
        if (d !== 0)
            return d;
    }
    return 0;
}
function AboutSection() {
    const [version, setVersion] = SP_REACT.useState("");
    const [check, setCheck] = SP_REACT.useState({ checking: false });
    SP_REACT.useEffect(() => {
        getVersion().then(setVersion);
    }, []);
    const checkForUpdates = async () => {
        setCheck({ checking: true });
        try {
            const res = await fetch(LATEST_RELEASE, {
                headers: { Accept: "application/vnd.github+json" },
            });
            if (!res.ok)
                throw new Error(`GitHub answered ${res.status}`);
            const release = await res.json();
            const latest = String(release.tag_name ?? "").replace(/^v/, "");
            const diff = compareVersions(version, latest);
            if (diff < 0) {
                setCheck({
                    checking: false,
                    message: `Version ${latest} is available.`,
                    url: release.html_url,
                });
            }
            else if (diff > 0) {
                setCheck({
                    checking: false,
                    message: `This version is newer than the latest release (${latest}).`,
                });
            }
            else {
                setCheck({ checking: false, message: "You're up to date." });
            }
        }
        catch (e) {
            setCheck({
                checking: false,
                message: `Couldn't check for updates: ${e instanceof Error ? e.message : e}`,
            });
        }
    };
    return (SP_JSX.jsxs(DFL.PanelSection, { title: "About", children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: "Version", description: version || "unknown" }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", disabled: check.checking || !version, onClick: checkForUpdates, children: check.checking ? "Checking…" : "Check for updates" }) }), check.message && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { description: check.message }) })), check.url && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => {
                        DFL.Navigation.CloseSideMenus();
                        DFL.Navigation.NavigateToExternalWeb(check.url);
                    }, children: "Open release page" }) }))] }));
}
/** The type's name without its "(back buttons)" note, for use in sentences. */
function profileName(s, id) {
    const label = s.profiles.find((p) => p.id === id)?.label ?? id;
    return label.split(" (")[0];
}
/** A short headline, plus at most one line on what to do next. */
function status(s) {
    const target = s.hosts.find((h) => h.address === s.target);
    switch (s.state) {
        case "off":
            return { title: "Off" };
        case "starting":
            return { title: "Starting…" };
        case "pairing":
            if (s.options.profile === "switch_pro") {
                return {
                    title: "Ready to pair",
                    hint: "On a Switch, open Controllers → Change Grip/Order. On other devices, open Bluetooth settings and pick “Pro Controller”.",
                };
            }
            return {
                title: "Ready to pair",
                hint: `On your device, open Bluetooth settings and pick the Deck. It shows up as a ${profileName(s, s.options.profile)} controller.`,
            };
        case "reconnecting":
            return {
                title: `Connecting to ${target?.name ?? "your device"}…`,
                hint: "Make sure its Bluetooth is on.",
            };
        case "idle":
            return target
                ? { title: `Disconnected from ${target.name}` }
                : {
                    title: "No device paired yet",
                    hint: "Pair one below as this controller type.",
                };
        case "waiting":
            return {
                title: "Waiting for the cable",
                hint: "Connect the Deck to your computer with a USB-C cable.",
            };
        case "connected":
            return { title: `Connected to ${s.host}` };
    }
}
/** Separate lines of description text, for steps and tips. */
function Lines({ lines }) {
    return (SP_JSX.jsx(SP_JSX.Fragment, { children: lines.map((line) => (SP_JSX.jsx("div", { style: { marginTop: "4px" }, children: line }, line))) }));
}
function UsbModeRows({ s, setState, }) {
    const u = s.usb;
    if (!u) {
        return (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { description: "Checking USB mode\u2026" }) }));
    }
    const switchable = u.configured !== null;
    const confirmSwitch = (enable) => DFL.showModal(SP_JSX.jsx(DFL.ConfirmModal, { strTitle: enable ? "Turn on USB mode?" : "Turn off USB mode?", strDescription: enable
            ? "The Deck restarts to turn it on. While USB mode is on, USB drives, hubs and docks " +
                "may not work, the Deck can't boot from USB, and it charges slowly from a computer. " +
                "You can turn it off here at any time."
            : "The Deck restarts and its USB-C port works normally again.", strOKButtonText: enable ? "Turn on and restart" : "Turn off and restart", onOK: async () => {
            const next = await setUsbMode(enable);
            setState(next);
            if (next.usb?.configured === enable)
                SteamClient.System.RestartPC();
        } }));
    if (switchable && u.configured !== u.active) {
        return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { description: `USB mode turns ${u.configured ? "on" : "off"} after a restart.` }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => SteamClient.System.RestartPC(), children: "Restart now" }) })] }));
    }
    if (u.active) {
        return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { description: "USB mode is on." }) }), switchable && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => confirmSwitch(false), children: "Turn off USB mode" }) }))] }));
    }
    if (switchable) {
        return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { description: "A cable needs USB mode, which lets the USB-C port act as a controller. Turning it on restarts the Deck." }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => confirmSwitch(true), children: "Turn on USB mode" }) })] }));
    }
    return (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: "Turn on USB mode in the BIOS", description: SP_JSX.jsxs(SP_JSX.Fragment, { children: [`It can't be switched from here on BIOS ${u.bios || "(unknown)"}.`, SP_JSX.jsx(Lines, { lines: [
                            "1. Turn the Deck off.",
                            "2. Hold Volume + and press Power.",
                            "3. Setup Utility → Advanced → USB Configuration.",
                            "4. Set USB Dual Role Device to DRD.",
                        ] })] }) }) }));
}
function useBackendState() {
    const [state, setState] = SP_REACT.useState(null);
    SP_REACT.useEffect(() => {
        getState().then(setState);
        const listener = addEventListener("state", setState);
        return () => {
            removeEventListener("state", listener);
        };
    }, []);
    return [state, setState];
}
function HostRow({ s, host }) {
    const sameType = host.profile === s.options.profile;
    const connected = s.state === "connected" && s.target === host.address;
    const description = connected
        ? "Connected"
        : sameType
            ? `Paired as ${profileName(s, host.profile)}`
            : `Paired as ${profileName(s, host.profile)}. Switch to that type to use it.`;
    return (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: host.name, description: description, childrenLayout: "below", children: SP_JSX.jsxs(DFL.Focusable, { "flow-children": "horizontal", style: { display: "flex", gap: "8px", width: "100%" }, children: [SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0 }, disabled: !s.running || !sameType || connected, onClick: () => connect(host.address), children: "Connect" }), SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0 }, onClick: () => forget(host.address), children: "Forget" })] }) }) }));
}
function Content() {
    const [s, setState] = useBackendState();
    const [busy, setBusy] = SP_REACT.useState(false);
    if (!s)
        return null;
    const withBusy = (fn) => async () => {
        setBusy(true);
        try {
            setState(await fn());
        }
        finally {
            setBusy(false);
        }
    };
    const wired = s.options.connection === "usb";
    // Only types with a ⋯ button of their own can take the Deck's.
    const hasQam = !!s.profiles.find((p) => p.id === s.options.profile)?.qam;
    const sendsQam = hasQam && s.options.qam_to_host;
    const profiles = wired ? s.profiles.filter((p) => p.usb) : s.profiles;
    const needsUsbMode = wired && !s.running && !s.usb?.active;
    const st = status(s);
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsxs(DFL.PanelSection, { children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: "Use as controller", description: needsUsbMode
                                ? "Turn on USB mode below first."
                                : undefined, checked: s.running, disabled: busy || needsUsbMode, onChange: (enabled) => withBusy(() => setEnabled(enabled))() }) }), s.running && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: st.title, description: st.hint }) })), s.error && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: "Last error", description: s.error }) })), s.state === "connected" && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => toggleScreen(), children: s.screen_off
                                ? "Turn Deck screen on"
                                : "Turn Deck screen off" }) }))] }), SP_JSX.jsxs(DFL.PanelSection, { title: "Connection", children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { label: "Connect with", disabled: busy, rgOptions: [
                                { data: "bluetooth", label: "Bluetooth" },
                                { data: "usb", label: "USB cable" },
                            ], selectedOption: s.options.connection, onChange: (o) => withBusy(() => setOption("connection", o.data))() }) }), wired && SP_JSX.jsx(UsbModeRows, { s: s, setState: setState })] }), SP_JSX.jsx(DFL.PanelSection, { title: "Controller type", children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { layout: "below", description: wired
                            ? "Only the PS5 types work over USB."
                            : "Each type is paired separately.", disabled: busy, rgOptions: profiles.map((p) => ({
                            data: p.id,
                            label: p.label,
                        })), selectedOption: s.options.profile, onChange: (o) => withBusy(() => setOption("profile", o.data))() }) }) }), SP_JSX.jsxs(DFL.PanelSection, { title: "While connected", children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { description: SP_JSX.jsx(Lines, { lines: [
                                    sendsQam
                                        ? "Press Steam + ⋯ or tap the screen to turn the screen on or off."
                                        : "Press ⋯ or tap the screen to turn the screen on or off.",
                                    "Hold ⋯ for 2 seconds to stop.",
                                    ...(wired
                                        ? []
                                        : [
                                            "Bluetooth controllers and keyboards paired to the Deck are paused.",
                                        ]),
                                ] }) }) }), !wired && (SP_JSX.jsxs(DFL.PanelSection, { title: "Devices", children: [s.hosts.map((h) => (SP_JSX.jsx(HostRow, { s: s, host: h }, h.address))), s.running &&
                                s.state !== "connected" &&
                                s.state !== "pairing" && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => pair(), children: "Pair a new device" }) })), !s.running && s.hosts.length === 0 && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { description: "Turn on \u201CUse as controller\u201D to pair a device." }) }))] })), SP_JSX.jsxs(DFL.PanelSection, { title: "Options", children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: "Screen off while connected", checked: s.options.screen_off, onChange: async (v) => setState(await setOption("screen_off", v)) }) }), s.options.profile === "dualshock4" && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: "FTC robot map", description: "Shows the robot on a field map while connected. Tap the map to send the robot there.", checked: s.options.robot_map !== false, onChange: async (v) => setState(await setOption("robot_map", v)) }) })), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: "Keep the Deck awake while connected", description: "Turns off the Deck's sleep timer while connected, it doesn't see you using it otherwise.", checked: s.options.keep_awake, onChange: async (v) => setState(await setOption("keep_awake", v)) }) }), s.options.profile === "switch_pro" && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: "Keep the Deck's A/B/X/Y", description: "Each button sends its own letter instead of the one in the same spot on a Switch.", checked: s.options.switch_deck_layout, onChange: async (v) => setState(await setOption("switch_deck_layout", v)) }) })), hasQam && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: "Send \u22EF to your device", description: "Steam + \u22EF then turns the Deck screen on or off.", checked: s.options.qam_to_host, onChange: async (v) => setState(await setOption("qam_to_host", v)) }) }))] })] }), SP_JSX.jsx(FtcUpdateSection, {})] }));
}
var index = definePlugin(() => {
    let lastState = "off";
    // Also puts the sleep timers back if Steam or the plugin went down while connected.
    getState().then((s) => keepAwake(s.state === "connected" && s.options.keep_awake));
    const stateListener = addEventListener("state", (s) => {
        keepAwake(s.state === "connected" && s.options.keep_awake);
        if (s.state === "connected" && lastState !== "connected") {
            // The Deck's controller now belongs to the host, so the menu can't be used anyway.
            DFL.Navigation.CloseSideMenus();
            toaster.toast({
                title: "FTC Deck Controller",
                body: `Connected to ${s.host}`,
            });
        }
        else if (lastState === "connected" && s.state !== "connected") {
            toaster.toast({
                title: "FTC Deck Controller",
                body: "Disconnected",
            });
        }
        lastState = s.state;
    });
    routerHook.addGlobalComponent("FtcDeckControllerBlanker", ScreenBlanker);
    routerHook.addGlobalComponent("FtcDeckControllerRobotMap", FieldMap);
    const errorListener = addEventListener("error", (message) => {
        toaster.toast({ title: "FTC Deck Controller", body: message });
    });
    return {
        name: "FTC Deck Controller",
        titleView: (SP_JSX.jsx("div", { className: DFL.staticClasses.Title, children: "FTC Deck Controller" })),
        content: SP_JSX.jsx(Content, {}),
        icon: SP_JSX.jsx(FaGamepad, {}),
        onDismount() {
            keepAwake(false);
            routerHook.removeGlobalComponent("FtcDeckControllerBlanker");
            routerHook.removeGlobalComponent("FtcDeckControllerRobotMap");
            disposeBlanker();
            removeEventListener("state", stateListener);
            removeEventListener("error", errorListener);
        },
    };
});

export { index as default };
//# sourceMappingURL=index.js.map
