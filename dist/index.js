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
const setAllianceCall = callable("set_alliance");
const setCornerCall = callable("set_corner");
// Start corners, same order as DeckLink.Config.blueStarts/redStarts on the robot.
const CORNERS = [[0, 0], [144, 0], [0, 144], [144, 144]];
const ALLIANCE_COLORS = { RED: "#d32f2f", BLUE: "#1e63d6" };

// Route preview: the same planner as the robot (deck/FieldPlanner.java) with the same defaults
// as DeckLink.Config (obstacles, robotRadius, obstacleClearance, wallMargin). If those change on
// the robot, change them here too, or the map just shows a slightly different line.
const PLAN = {
    obstacles: [
        [46.5, 52, 49, 92],        // HIVE frame base, left
        [95, 52, 97.5, 92],        // HIVE frame base, right
        [44.5, 138, 51.5, 144],    // FLOWER, top wall
        [92.5, 0, 99.5, 6],        // FLOWER, bottom wall
        [0, 44.5, 6, 51.5],        // FLOWER, left wall
        [138, 92.5, 144, 99.5],    // FLOWER, right wall
    ],
    robotRadius: 12.7, clearance: 3, maxFillet: 18, min: 9, max: 135,
};
function planInside(x, y, shrink = 0) {
    const g = PLAN.robotRadius - shrink;
    return PLAN.obstacles.some((o) => x > o[0] - g && x < o[2] + g && y > o[1] - g && y < o[3] + g);
}
function segmentHitsBox(ax, ay, bx, by, minX, minY, maxX, maxY) {
    const dx = bx - ax, dy = by - ay;
    let t0 = 0, t1 = 1;
    const p = [-dx, dx, -dy, dy], q = [ax - minX, maxX - ax, ay - minY, maxY - ay];
    for (let i = 0; i < 4; i++) {
        if (p[i] === 0) {
            if (q[i] <= 0) return false;
        } else {
            const t = q[i] / p[i];
            if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
            else { if (t < t0) return false; if (t < t1) t1 = t; }
        }
    }
    return t1 - t0 > 1e-6;
}
function planBlocked(a, b) {
    const g = PLAN.robotRadius - 0.01;
    return PLAN.obstacles.some((o) => segmentHitsBox(a[0], a[1], b[0], b[1], o[0] - g, o[1] - g, o[2] + g, o[3] + g));
}
function planPushOut(x, y) {
    const pad = PLAN.robotRadius + PLAN.clearance;
    for (let pass = 0; pass < 4 && planInside(x, y); pass++) {
        for (const o of PLAN.obstacles) {
            const minX = o[0] - pad, minY = o[1] - pad, maxX = o[2] + pad, maxY = o[3] + pad;
            if (!(x > minX && x < maxX && y > minY && y < maxY)) continue;
            let best = null;
            for (const p of [[minX, y], [maxX, y], [x, minY], [x, maxY]]) {
                if (p[0] < PLAN.min || p[0] > PLAN.max || p[1] < PLAN.min || p[1] > PLAN.max) continue;
                if (!best || Math.hypot(p[0] - x, p[1] - y) < Math.hypot(best[0] - x, best[1] - y)) best = p;
            }
            if (best) [x, y] = best;
        }
    }
    return [x, y];
}
// Rounded corners, same as FieldPlanner.smooth: pieces [a, b] (line) or [e, c, x] (curve).
function planAlong(from, to, d) {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (len < 1e-9) return from.slice();
    return [from[0] + (to[0] - from[0]) / len * d, from[1] + (to[1] - from[1]) / len * d];
}
function planCurveClear(e, c, x) {
    for (let k = 0; k <= 24; k++) {
        const t = k / 24, u = 1 - t;
        if (planInside(u * u * e[0] + 2 * u * t * c[0] + t * t * x[0], u * u * e[1] + 2 * u * t * c[1] + t * t * x[1], 0.01)) return false;
    }
    return true;
}
function planSmooth(route) {
    const n = route.length, fillet = Array(n).fill(0), pieces = [];
    for (let i = 1; i < n - 1; i++) {
        const a = route[i - 1], c = route[i], b = route[i + 1];
        let d = Math.min(PLAN.maxFillet, Math.min(Math.hypot(c[0] - a[0], c[1] - a[1]), Math.hypot(b[0] - c[0], b[1] - c[1])) / 2);
        while (d > 0.5 && !planCurveClear(planAlong(c, a, d), c, planAlong(c, b, d))) d *= 0.7;
        fillet[i] = d > 0.5 ? d : 0;
    }
    const addLine = (a, b) => { if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-6) pieces.push([a, b]); };
    let cur = route[0];
    for (let i = 1; i < n; i++) {
        const c = route[i];
        if (i === n - 1 || fillet[i] === 0) { addLine(cur, c); cur = c; continue; }
        const e = planAlong(c, route[i - 1], fillet[i]), x = planAlong(c, route[i + 1], fillet[i]);
        addLine(cur, e);
        pieces.push([e, c, x]);
        cur = x;
    }
    if (!pieces.length) pieces.push([route[0], route[n - 1]]);
    return pieces;
}
// Graph nodes, same order as FieldPlanner.graphNodes on the robot: 0 = from, 1 = goal, then
// each grown obstacle's corners that are on the field and not inside another obstacle.
function planNodes(from, goal) {
    const nodes = [from, goal];
    const pad = PLAN.robotRadius + PLAN.clearance;
    for (const o of PLAN.obstacles) {
        for (const c of [[o[0] - pad, o[1] - pad], [o[2] + pad, o[1] - pad], [o[0] - pad, o[3] + pad], [o[2] + pad, o[3] + pad]]) {
            if (c[0] < PLAN.min || c[0] > PLAN.max || c[1] < PLAN.min || c[1] > PLAN.max || planInside(c[0], c[1])) continue;
            nodes.push(c);
        }
    }
    return nodes;
}
// [[x, y], ...] from the start to the (maybe moved) goal, around the obstacles. firstVia (a
// node number >= 2) forces the first turn point, like FieldPlanner.plan(..., firstVia).
function planRoute(sx, sy, tx, ty, firstVia = -1) {
    const clampW = (v) => Math.max(PLAN.min, Math.min(PLAN.max, v));
    const route = [[sx, sy]];
    const goal = planPushOut(clampW(tx), clampW(ty));
    let from = [sx, sy];
    if (planInside(sx, sy)) { from = planPushOut(sx, sy); route.push(from); }
    const nodes = planNodes(from, goal);
    if (firstVia < 2 || firstVia >= nodes.length || planBlocked(from, nodes[firstVia])) firstVia = -1;
    const n = nodes.length, dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false);
    dist[0] = 0;
    for (let iter = 0; iter < n; iter++) {
        let u = -1;
        for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
        if (u < 0 || dist[u] === Infinity || u === 1) break;
        done[u] = true;
        for (let v = 0; v < n; v++) {
            if (done[v] || v === u) continue;
            if (u === 0 && firstVia >= 0 && v !== firstVia) continue;
            if (planBlocked(nodes[u], nodes[v])) continue;
            const d = dist[u] + Math.hypot(nodes[v][0] - nodes[u][0], nodes[v][1] - nodes[u][1]);
            if (d < dist[v]) { dist[v] = d; prev[v] = u; }
        }
    }
    if (prev[1] < 0) { route.push(goal); return route; }
    const mid = [];
    for (let v = 1; v !== 0; v = prev[v]) mid.unshift(nodes[v]);
    return route.concat(mid);
}

// ---- Route AI: learns how long routes take on YOUR robot and picks the fastest ----------------
// A small online linear model, trained on the Deck from every finished Deck drive:
//   time = w0 + w1 * length (in) + w2 * sqrt(length) + w3 * turning (rad, total of the
//            route's corners) + w4 * heading change (rad)
// "time" is until the robot is SETTLED on the spot (path time + settle time, both measured by
// the robot), not just until the path ends. sqrt(length) is there because short drives never
// reach full speed (speeding up and slowing down takes most of a short drive).
// Recursive least squares (forgetting 0.995, so it keeps up as the robot changes). It starts
// from a sensible guess, so it already picks reasonable routes before it has any data.
// For each tap it compares the shortest route with every route that turns first at a different
// corner (the robot can only be told the first turn point), and sends the fastest one's turn
// point with the tap as buttons. The robot times the drive and sends the time back
// (RESULT frame) and then how long it took to settle and where it was when the path ended
// (SETTLE frame), and the model learns from it. It also keeps an average of how far past (or
// short of) the spot the robot ends up and how long it settles: a tuning hint for Pedro.
// Saved in the Deck's localStorage.
// TURNED OFF until a ref says it's allowed (a Deck that picks routes might count as a
// "computer"). The code stays here; set this to true to bring the route AI back. While it's
// false the Deck never picks a route, never sends the L3+R3 route buttons, doesn't learn, and
// doesn't show the AI panel: taps just drive the robot's own shortest route.
const ROUTE_AI_AVAILABLE = false;
const AI_KEY = "ftc-deck-controller.routeModel";
const AI_SETTINGS_KEY = "ftc-deck-controller.routeAi";
const AI_LAMBDA = 0.995;
const AI_MAX_RATIO = 1.5;    // only consider routes up to 1.5x the shortest
const AI_MAX_VIA = 23;       // what the buttons can carry
const AI_EXPLORE = 0.25;     // practice mode: how often it tries a close runner-up
const AI_N = 5;              // model inputs: [1, length, sqrt(length), turning, heading change]
const AI_END_RATE = 0.15;    // how fast the overshoot / settle averages follow new drives
function aiEndNew() { return { n: 0, miss: 0, settle: 0, failed: 0 }; }
function aiNew() {
    const diag = [0.25, 1e-4, 0.01, 0.05, 0.05];
    return {
        w: [0.7, 1 / 50, 0.1, 0.15, 0.2],
        P: diag.map((d, i) => diag.map((_, j) => (i === j ? d : 0))),
        n: 0,
        end: aiEndNew(),
    };
}
function aiLoad() {
    try {
        const m = JSON.parse(localStorage.getItem(AI_KEY) || "null");
        if (m && m.w && m.w.length === AI_N && m.P && m.P.length === AI_N) {
            if (!m.end) m.end = aiEndNew();
            return m;
        }
    } catch { }
    return aiNew();   // nothing saved yet, or an older model (different inputs): start over
}
function aiReset() {
    AI.model = aiNew();
    AI.active = null;
    AI.last = null;
    localStorage.removeItem(AI_KEY);
    AI.listeners.forEach((f) => f());
}
// Where the robot ends up: running averages (the first few drives count equally).
function aiLearnEnd(m, miss, settle, failed) {
    const e = m.end;
    e.n += 1;
    const k = Math.max(AI_END_RATE, 1 / e.n);
    if (miss != null) e.miss += k * (miss - e.miss);
    e.failed += k * ((failed ? 1 : 0) - e.failed);
    if (settle != null) e.settle += k * (settle - e.settle);
}
const AI = { model: aiLoad(), active: null, last: null, listeners: new Set() };
function aiSettings() {
    if (!ROUTE_AI_AVAILABLE) return { enabled: false, practice: false };
    try { return { enabled: true, practice: false, ...JSON.parse(localStorage.getItem(AI_SETTINGS_KEY) || "{}") }; }
    catch { return { enabled: true, practice: false }; }
}
function aiSetSettings(next) {
    localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(next));
    AI.listeners.forEach((f) => f());
}
function aiDot(a, b) { return a.reduce((t, v, i) => t + v * b[i], 0); }
function aiPredict(m, f) { return Math.max(0.1, aiDot(m.w, f)); }
function aiLearn(m, f, y) {
    const pred = aiPredict(m, f);
    if (!(y > 0.2) || y > 3 * pred + 3) return false;   // bumped, stuck, or a bad reading
    const Pf = m.P.map((row) => aiDot(row, f));
    const k = Pf.map((v) => v / (AI_LAMBDA + aiDot(f, Pf)));
    const err = y - aiDot(m.w, f);
    m.w = m.w.map((wi, i) => wi + k[i] * err);
    m.P = m.P.map((row, i) => row.map((pij, j) => (pij - k[i] * Pf[j]) / AI_LAMBDA));
    m.n += 1;
    return true;
}
function aiPieceLength(pc) {
    if (pc.length === 2) return Math.hypot(pc[1][0] - pc[0][0], pc[1][1] - pc[0][1]);
    let len = 0, prev = pc[0];
    for (let k = 1; k <= 16; k++) {
        const t = k / 16, u = 1 - t;
        const p = [u * u * pc[0][0] + 2 * u * t * pc[1][0] + t * t * pc[2][0], u * u * pc[0][1] + 2 * u * t * pc[1][1] + t * t * pc[2][1]];
        len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
        prev = p;
    }
    return len;
}
function aiWrap(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a <= -Math.PI) a += 2 * Math.PI; return a; }
// [1, length, sqrt(length), turning, heading change] for a route
function aiFeatures(route, pieces, headingChangeRad) {
    const L = pieces.reduce((t, pc) => t + aiPieceLength(pc), 0);
    let T = 0;
    for (let i = 1; i + 1 < route.length; i++) {
        const a = Math.atan2(route[i][1] - route[i - 1][1], route[i][0] - route[i - 1][0]);
        const b = Math.atan2(route[i + 1][1] - route[i][1], route[i + 1][0] - route[i][0]);
        T += Math.abs(aiWrap(b - a));
    }
    return [1, L, Math.sqrt(L), T, Math.abs(headingChangeRad)];
}
// The AI's pick for a drive from pose to (tx, ty[, headingDeg]):
// {via, route, pieces, features, predicted, options}
function aiChoose(pose, tx, ty, headingDeg, explore) {
    const m = AI.model;
    const hc = headingDeg == null ? 0 : aiWrap(((headingDeg - pose.heading) * Math.PI) / 180);
    const make = (via, route) => {
        const pieces = planSmooth(route);
        const features = aiFeatures(route, pieces, hc);
        return { via, route, pieces, features, predicted: aiPredict(m, features), length: features[1] };
    };
    const shortest = make(0, planRoute(pose.x, pose.y, tx, ty));
    const options = [shortest];
    const seen = new Set([JSON.stringify(shortest.route.map((p) => p.map((v) => Math.round(v))))]);
    const from = planInside(pose.x, pose.y) ? planPushOut(pose.x, pose.y) : [pose.x, pose.y];
    const clampW = (v) => Math.max(PLAN.min, Math.min(PLAN.max, v));
    const nodes = planNodes(from, planPushOut(clampW(tx), clampW(ty)));
    for (let v = 2; v < Math.min(nodes.length, AI_MAX_VIA + 1); v++) {
        if (planBlocked(from, nodes[v])) continue;
        const route = planRoute(pose.x, pose.y, tx, ty, v);
        const key = JSON.stringify(route.map((p) => p.map((c) => Math.round(c))));
        if (seen.has(key)) continue;
        seen.add(key);
        const opt = make(v, route);
        if (opt.length <= shortest.length * AI_MAX_RATIO) options.push(opt);
    }
    options.sort((a, b) => a.predicted - b.predicted);
    let pick = options[0];
    if (explore && options.length > 1 && Math.random() < AI_EXPLORE) {
        const close = options.slice(1).filter((o) => o.predicted <= pick.predicted * 1.25);
        if (close.length) pick = close[Math.floor(Math.random() * close.length)];
    }
    return { ...pick, options: options.length };
}
// Every robot update (even with the map hidden): learn when a drive we picked finishes.
function aiOnRobot(robot) {
    if (!ROUTE_AI_AVAILABLE) return;
    const a = AI.active;
    if (!a || a.done || !robot || !robot.connected) return;
    if (robot.state === "DRIVING") a.sawDriving = true;
    if (!a.sawDriving) return;
    if (robot.state === "CANCELLED" || robot.state === "MANUAL") { a.done = true; return; }
    if (robot.state !== "ARRIVED") return;
    // 1) the path ended: the robot's drive time (RESULT frame)
    const r = robot.result;
    if (a.driveSeconds == null) {
        if (!(r && r.seconds && r.via === a.via)) return;
        a.driveSeconds = r.seconds;
        AI.listeners.forEach((f) => f());
    }
    // 2) settled on the spot, or gave up (SETTLE frame). Only frames sent after this drive
    // started get here (the robot clears them when it starts, before it reports DRIVING).
    const st = robot.settle;
    if (!st || !(st.seconds || st.failed)) return;
    a.done = true;
    aiLearnEnd(AI.model, st.miss, st.seconds, st.failed);
    const actual = st.failed ? null : a.driveSeconds + st.seconds;
    const learned = actual != null && aiLearn(AI.model, a.features, actual);
    localStorage.setItem(AI_KEY, JSON.stringify(AI.model));
    AI.last = { predicted: a.predicted, actual, drive: a.driveSeconds, settle: st.seconds, miss: st.miss, failed: st.failed, learned };
    AI.listeners.forEach((f) => f());
}
const clearTargetCall = callable("clear_target");
const MAP_ROT_KEY = "ftc-deck-controller.mapRotation";
const FIELD = 144;
// 2026-27 BIOBUZZ field, top-down in Pedro coordinates (x right, y up).
// From the Pedro Pathing Visualizer (Apache-2.0): https://github.com/Pedro-Pathing/Visualizer
const FIELD_IMAGE = "data:image/webp;base64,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";
const ROBOT_SIZE = 18;
const HEADING_DRAG = 6; // inches of drag before a drag sets the heading
const STATE_COLORS = { MANUAL: "#4aa3ff", DRIVING: "#ffb020", ARRIVED: "#3ddc84", CANCELLED: "#ff5c5c", SETUP: "#c07cff" };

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
    const [, setAiTick] = SP_REACT.useState(0);
    const [resetArm, setResetArm] = SP_REACT.useState(0);   // "Reset AI" needs a second tap
    SP_REACT.useEffect(() => {
        const f = () => setAiTick((t) => t + 1);
        AI.listeners.add(f);
        return () => { AI.listeners.delete(f); };
    }, []);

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
        const ai = aiSettings();
        if (ai.enabled && pose && robot && robot.connected) {
            const pick = aiChoose(pose, drag.x, drag.y, drag.heading, ai.practice);
            AI.active = { ...pick, x: drag.x, y: drag.y, sawDriving: false, done: false };
            setTargetCall(drag.x, drag.y, drag.heading, pick.via);
        } else {
            AI.active = null;
            setTargetCall(drag.x, drag.y, drag.heading);
        }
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
    const setup = connected && state === "SETUP";
    const target = drag || (robot && robot.target);

    // field drawing
    const parts = [h("rect", { key: "bg", x: 0, y: 0, width: FIELD, height: FIELD, fill: "#2b2f36" }),
        h("image", { key: "field", href: FIELD_IMAGE, x: 0, y: 0, width: FIELD, height: FIELD, preserveAspectRatio: "none", transform: `rotate(${-rot} ${FIELD / 2} ${FIELD / 2})` })];
    for (let i = 1; i < 6 && !FIELD_IMAGE; i++) {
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
            // the route the robot takes (around the center structure), not a straight line
            // the AI's chosen route while it drives; a live AI preview while dragging
            const ai = aiSettings();
            const active = AI.active && !drag && Math.hypot(AI.active.x - target.x, AI.active.y - target.y) < 0.5 ? AI.active : null;
            const pieces = setup ? [[[pose.x, pose.y], [target.x, target.y]]]
                : active ? active.pieces
                : ai.enabled ? aiChoose(pose, target.x, target.y, target.heading, false).pieces
                : planSmooth(planRoute(pose.x, pose.y, target.x, target.y));
            const sv = (p) => fieldToSvg(p[0], p[1], rot).join(" ");
            const d = "M " + sv(pieces[0][0]) + " " + pieces.map((pc) => pc.length === 2 ? "L " + sv(pc[1]) : "Q " + sv(pc[1]) + " " + sv(pc[2])).join(" ");
            parts.push(h("path", { key: "path", d, fill: "none", stroke: "#ffb020", strokeWidth: 0.8, strokeDasharray: "3 2", strokeLinejoin: "round" }));
        }
        parts.push(h("circle", { key: "tgt", cx: tu, cy: tv, r: 4, fill: "none", stroke: "#ffb020", strokeWidth: 1.2 }));
        parts.push(h("circle", { key: "tgtdot", cx: tu, cy: tv, r: 1, fill: "#ffb020" }));
        if (target.heading !== null && target.heading !== undefined) {
            const a = ((target.heading + rot) * Math.PI) / 180;
            parts.push(h("line", { key: "tgth", x1: tu, y1: tv, x2: tu + 9 * Math.cos(a), y2: tv - 9 * Math.sin(a), stroke: "#ffb020", strokeWidth: 1.5 }));
        }
    }
    if (connected && robot.robot_target && !drag && !setup) {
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

    // ---- robot in INIT: alliance, then start corner. A button shows "..." until the robot
    // sends it back on the light bar (it also rumbles the Deck), then a check mark.
    const smallButton = (label, onClick, style) => h("div", {
        onClick, style: {
            padding: "12px 8px", margin: "6px 0", borderRadius: 10, background: "#3d4450", color: "#fff",
            fontSize: 18, fontWeight: 700, textAlign: "center", userSelect: "none", boxSizing: "border-box", ...style,
        },
    }, label);
    const pending = robot && robot.pending;
    const setupPanel = () => {
        const alliance = robot && robot.alliance;
        const allianceButton = (name, cmd) => {
            const on = alliance === name, waiting = pending === cmd;
            return smallButton((on ? "\u2713 " : "") + name + (waiting ? " \u2026" : ""), () => setAllianceCall(name), {
                flex: 1, margin: "0 4px", background: on ? ALLIANCE_COLORS[name] : "#2a2f37",
                border: `3px solid ${ALLIANCE_COLORS[name]}`,
            });
        };
        // corner buttons laid out where each corner is on screen (follows Rotate map)
        const cells = [null, null, null, null];
        CORNERS.forEach(([cx, cy], i) => {
            const [u, v] = fieldToSvg(cx, cy, rot);
            cells[(v < FIELD / 2 ? 0 : 2) + (u < FIELD / 2 ? 0 : 1)] = i;
        });
        const arrows = ["\u2196", "\u2197", "\u2199", "\u2198"];
        const cornerButton = (i, cell) => {
            const on = robot && robot.corner === i, waiting = pending === 3 + i;
            return smallButton(`${on ? "\u2713" : arrows[cell]} Corner${waiting ? " \u2026" : ""}`,
                () => alliance && setCornerCall(i), {
                    width: "calc(50% - 8px)", margin: 4, opacity: alliance ? 1 : 0.35,
                    background: on ? "#2e7d32" : "#3d4450",
                });
        };
        return h("div", { style: { margin: "4px 0 6px" } },
            h("div", { style: { fontSize: 15, color: "#8b929c", margin: "4px 0" } }, "1. Alliance"),
            h("div", { style: { display: "flex", margin: "0 -4px" } },
                allianceButton("RED", 1), allianceButton("BLUE", 2)),
            h("div", { style: { fontSize: 15, color: "#8b929c", margin: "10px 0 4px" } },
                alliance ? "2. Start corner" : "2. Start corner (pick an alliance first)"),
            h("div", { style: { display: "flex", flexWrap: "wrap", margin: "0 -4px" } },
                ...cells.map((i, cell) => cornerButton(i, cell))));
    };

    const aiPanel = () => {
        const ai = aiSettings(), m = AI.model, last = AI.last, a = AI.active;
        const toggle = (label, on, onClick) => smallButton(label, onClick, {
            flex: 1, margin: "0 4px", fontSize: 15, padding: "10px 6px", background: on ? "#2e7d32" : "#3d4450",
        });
        let status = `learned from ${m.n} drive${m.n === 1 ? "" : "s"}`;
        if (a && !a.done && a.driveSeconds != null) status = `path done in ${a.driveSeconds.toFixed(1)} s, settling\u2026 \u00b7 ` + status;
        else if (a && !a.done) status = `picked 1 of ${a.options} routes, ~${a.predicted.toFixed(1)} s \u00b7 ` + status;
        else if (last && last.failed) status = `last drive didn't settle on the spot \u00b7 ` + status;
        else if (last && last.actual != null) status = `last ${last.actual.toFixed(1)} s (guessed ${last.predicted.toFixed(1)}) \u00b7 ` + status;
        // Where the robot ends up, on average: a hint for tuning Pedro.
        const e = m.end;
        let ends = null;
        if (e && e.n >= 3) {
            const miss = Math.abs(e.miss) < 0.5 ? "right on the spot"
                : `${Math.abs(e.miss).toFixed(1)} in ${e.miss > 0 ? "past the spot (overshoots)" : "short of the spot"}`;
            ends = `path ends ${miss}, settles in ${e.settle.toFixed(1)} s`;
            if (e.failed > 0.2) ends += ` \u00b7 ${Math.round(e.failed * 100)}% don't settle`;
        }
        const armed = resetArm && Date.now() - resetArm < 3000;
        return h("div", { style: { margin: "4px 0" } },
            line("Route AI", ai.enabled ? status : "off (shortest route)"),
            ends && line("Robot", ends),
            h("div", { style: { display: "flex", margin: "4px -4px 0" } },
                toggle(ai.enabled ? "AI routes: on" : "AI routes: off", ai.enabled, () => aiSetSettings({ ...ai, enabled: !ai.enabled })),
                toggle(ai.practice ? "Practice: on" : "Practice: off", ai.practice && ai.enabled, () => aiSetSettings({ ...ai, practice: !ai.practice })),
                smallButton(armed ? "Tap again to reset" : "Reset AI", () => {
                    if (armed) { aiReset(); setResetArm(0); }
                    else setResetArm(Date.now());
                }, { flex: 1, margin: "0 4px", fontSize: 15, padding: "10px 6px", background: armed ? "#c62828" : "#3d4450" })));
    };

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
                connected ? (setup ? "SET START" : (state || "CONNECTED")) : "NOT CONNECTED"),
            line("Robot", pose ? `(${pose.x.toFixed(0)}, ${pose.y.toFixed(0)}) ${pose.heading.toFixed(0)}°` : "-"),
            line(setup ? "Start" : "Target", target ? `(${target.x.toFixed(0)}, ${target.y.toFixed(0)})${target.heading != null ? " " + target.heading.toFixed(0) + "°" : ""}` : "-"),
            h("div", { style: { fontSize: 15, color: setup ? "#d9b8ff" : "#8b929c", margin: "10px 0 6px" } }, setup
                ? "Robot is in INIT. Pick alliance + corner, or tap the map where the robot is (drag = facing)."
                : "Tap = drive there. Drag = drive there and face that way. Any stick = driver takes over."),
            !setup && ROUTE_AI_AVAILABLE && aiPanel(),
            setup ? setupPanel() : panelButton("STOP", () => clearTargetCall(), "#c62828"),
            setup ? smallButton(`Rotate map (${rot}°)`, rotate) : panelButton(`Rotate map (${rot}°)`, rotate),
            setup ? smallButton("Screen off", () => toggleScreen$1()) : panelButton("Screen off", () => toggleScreen$1())));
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
// timers are set to "never" while controller mode is on and put back afterwards.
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
                                s.state !== "pairing" && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => pair(), children: "Pair a new device" }) })), !s.running && s.hosts.length === 0 && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { description: "Turn on \u201CUse as controller\u201D to pair a device." }) }))] })), SP_JSX.jsxs(DFL.PanelSection, { title: "Options", children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: "Screen off while connected", checked: s.options.screen_off, onChange: async (v) => setState(await setOption("screen_off", v)) }) }), s.options.profile === "dualshock4" && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: "FTC robot map", description: "Shows the robot on a field map while connected. Tap the map to send the robot there.", checked: s.options.robot_map !== false, onChange: async (v) => setState(await setOption("robot_map", v)) }) })), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: "Keep the Deck awake", description: "Turns off the Deck's sleep timer while \u201CUse as controller\u201D is on, since it doesn't see you using it otherwise. Your timer comes back when you turn it off.", checked: s.options.keep_awake, onChange: async (v) => setState(await setOption("keep_awake", v)) }) }), s.options.profile === "switch_pro" && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: "Keep the Deck's A/B/X/Y", description: "Each button sends its own letter instead of the one in the same spot on a Switch.", checked: s.options.switch_deck_layout, onChange: async (v) => setState(await setOption("switch_deck_layout", v)) }) })), hasQam && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: "Send \u22EF to your device", description: "Steam + \u22EF then turns the Deck screen on or off.", checked: s.options.qam_to_host, onChange: async (v) => setState(await setOption("qam_to_host", v)) }) }))] })] }), SP_JSX.jsx(FtcUpdateSection, {})] }));
}
var index = definePlugin(() => {
    let lastState = "off";
    // Also puts the sleep timers back if Steam or the plugin went down while connected.
    getState().then((s) => keepAwake(!!s.running && s.options.keep_awake));
    const stateListener = addEventListener("state", (s) => {
        keepAwake(!!s.running && s.options.keep_awake);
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
    const aiListener = addEventListener("robot", aiOnRobot);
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
            removeEventListener("robot", aiListener);
        },
    };
});

export { index as default };
//# sourceMappingURL=index.js.map
