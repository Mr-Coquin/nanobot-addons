import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VIEWER_PORT = Number(process.env.VIEWER_PORT || 6080);
const CDP_PORT = Number(process.env.CDP_PORT || 9222);
const CDP_BASE = `http://127.0.0.1:${CDP_PORT}`;
const WELCOME_URL = `http://127.0.0.1:${VIEWER_PORT}/welcome`;
const INDEX_HTML = fs.readFileSync(path.join(__dirname, "index.html"));
const WELCOME_HTML = fs.readFileSync(path.join(__dirname, "welcome.html"));

const clients = new Set();
const clientMeta = new Map();
let ownerClient = null;

let activeTargetId = null;
let knownTabIds = new Set();
let cdpWs = null;
let cdpReady = false;
let cdpConnecting = false;
let screencastRunning = false;
let nextCmdId = 1;
const pendingCmds = new Map();

let viewport = { width: 1280, height: 800 };
let viewMode = "fit";
let lastStateJson = "";
let lastStateObj = null;
let lastFrame = null;
let captureInFlight = null;
let resizeTimer = null;
let pollTimer = null;

function log(...args) {
  console.error("[cdp-viewer]", ...args);
}

function isWelcomeUrl(url) {
  const s = String(url || "");
  return s === WELCOME_URL || s.startsWith(`${WELCOME_URL}?`) || s.startsWith(`${WELCOME_URL}#`);
}

function isBlankOrWelcomeUrl(url) {
  const s = String(url || "");
  return !s || s === "about:blank" || isWelcomeUrl(s);
}

function sendJson(ws, payload) {
  if (!ws || ws.readyState !== 1) return;
  try {
    ws.send(JSON.stringify(payload));
  } catch {}
}

function broadcast(payload) {
  const raw = JSON.stringify(payload);
  for (const ws of clients) {
    if (ws.readyState === 1) {
      try {
        ws.send(raw);
      } catch {}
    }
  }
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

async function listPageTargets() {
  try {
    const items = await fetchJson(`${CDP_BASE}/json/list`);
    return Array.isArray(items)
      ? items.filter((t) => t.type === "page" && t.webSocketDebuggerUrl && !String(t.url || "").startsWith("devtools://"))
      : [];
  } catch {
    return [];
  }
}

async function createWelcomeTab() {
  if (cdpReady) {
    try {
      const res = await sendCdp("Target.createTarget", { url: WELCOME_URL });
      if (res?.targetId) {
        return { id: res.targetId, url: WELCOME_URL };
      }
    } catch {}
  }
  try {
    return await fetchJson(`${CDP_BASE}/json/new?${WELCOME_URL}`, { method: "PUT" });
  } catch {
    return await fetchJson(`${CDP_BASE}/json/new?${WELCOME_URL}`);
  }
}

function sendCdp(method, params = {}) {
  if (!cdpWs || cdpWs.readyState !== 1) {
    return Promise.reject(new Error("CDP not connected"));
  }
  const id = nextCmdId++;
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      pendingCmds.delete(id);
      reject(new Error(`CDP timeout: ${method}`));
    }, 5000);
    pendingCmds.set(id, { resolve, reject, timeout });
    try {
      cdpWs.send(JSON.stringify({ id, method, params }));
    } catch (err) {
      clearTimeout(timeout);
      pendingCmds.delete(id);
      reject(err);
    }
  });
}

function rejectAllPending(reason) {
  for (const [id, entry] of pendingCmds) {
    clearTimeout(entry.timeout);
    entry.reject(new Error(reason));
  }
  pendingCmds.clear();
}

async function captureAndBroadcastFrame() {
  if (!cdpReady || clients.size === 0 || !activeTargetId) return null;
  if (captureInFlight) return captureInFlight;
  const targetId = activeTargetId;
  const vp = { ...viewport };
  captureInFlight = (async () => {
    try {
      const res = await sendCdp("Page.captureScreenshot", {
        format: "jpeg",
        quality: 85,
      });
      if (res?.data && targetId === activeTargetId) {
        lastFrame = {
          targetId,
          data: res.data,
          width: vp.width,
          height: vp.height,
        };
        broadcast({
          type: "frame",
          data: res.data,
          width: vp.width,
          height: vp.height,
        });
        return lastFrame;
      }
    } catch {}
    return null;
  })();
  try {
    return await captureInFlight;
  } finally {
    captureInFlight = null;
  }
}

async function applyMetricsAndScreencast() {
  if (!cdpReady || clients.size === 0) return;
  try {
    await sendCdp("Emulation.setDeviceMetricsOverride", {
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: 1,
      mobile: false,
    });
  } catch {}
  try {
    if (screencastRunning) {
      await sendCdp("Page.stopScreencast").catch(() => {});
      screencastRunning = false;
    }
    await sendCdp("Page.startScreencast", {
      format: "jpeg",
      quality: 85,
      maxWidth: viewport.width,
      maxHeight: viewport.height,
      everyNthFrame: 1,
    });
    screencastRunning = true;
  } catch (err) {
    log("startScreencast failed:", err.message);
  }
  setTimeout(() => {
    captureAndBroadcastFrame().catch(() => {});
  }, 150);
}

async function stopScreencastIfIdle() {
  if (clients.size > 0 || !screencastRunning || !cdpReady) return;
  screencastRunning = false;
  try {
    await sendCdp("Page.stopScreencast");
  } catch {}
}

function closeCdpSocket() {
  cdpReady = false;
  screencastRunning = false;
  rejectAllPending("CDP socket closed");
  if (cdpWs) {
    try {
      cdpWs.close();
    } catch {}
    cdpWs = null;
  }
}

async function connectTarget(target) {
  if (!target || !target.webSocketDebuggerUrl) return;
  if (cdpConnecting) return;
  if (activeTargetId === target.id && cdpWs && cdpWs.readyState === 1) return;

  cdpConnecting = true;
  try {
    closeCdpSocket();
    if (activeTargetId !== target.id) {
      lastFrame = null;
    }
    activeTargetId = target.id;
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    cdpWs = ws;

    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("CDP connect timeout")), 5000);
      ws.addEventListener("open", () => {
        clearTimeout(timer);
        resolve();
      });
      ws.addEventListener("error", () => {
        clearTimeout(timer);
        reject(new Error("CDP connect error"));
      });
    });

    ws.addEventListener("message", (event) => {
      let msg;
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (msg.id !== undefined) {
        const entry = pendingCmds.get(msg.id);
        if (entry) {
          clearTimeout(entry.timeout);
          pendingCmds.delete(msg.id);
          if (msg.error) entry.reject(new Error(msg.error.message || "CDP error"));
          else entry.resolve(msg.result);
        }
        return;
      }
      if (msg.method === "Page.screencastFrame") {
        const { data, metadata, sessionId } = msg.params || {};
        sendCdp("Page.screencastFrameAck", { sessionId }).catch(() => {});
        if (data && clients.size > 0) {
          const width = metadata?.deviceWidth || viewport.width;
          const height = metadata?.deviceHeight || viewport.height;
          lastFrame = { targetId: activeTargetId, data, width, height };
          broadcast({
            type: "frame",
            data,
            width,
            height,
          });
        }
      } else if (msg.method === "Page.frameNavigated" || msg.method === "Page.loadEventFired") {
        syncTargetsAndState(false).catch(() => {});
        setTimeout(() => {
          captureAndBroadcastFrame().catch(() => {});
        }, 120);
      }
    });

    ws.addEventListener("close", () => {
      if (cdpWs === ws) {
        cdpReady = false;
        screencastRunning = false;
        cdpWs = null;
        rejectAllPending("CDP target closed");
        if (clients.size > 0) {
          syncTargetsAndState(true).catch(() => {});
        }
      }
    });

    cdpReady = true;
    await sendCdp("Page.enable").catch(() => {});
    if (clients.size > 0) {
      await applyMetricsAndScreencast();
    }
  } catch (err) {
    log("connectTarget failed:", err.message);
    closeCdpSocket();
  } finally {
    cdpConnecting = false;
  }
}

function buildState(targets) {
  const active = targets.find((t) => t.id === activeTargetId) || targets[0];
  const rawUrl = active?.url || WELCOME_URL;
  const displayUrl = isBlankOrWelcomeUrl(rawUrl) ? "" : rawUrl;
  const displayTitle = isWelcomeUrl(rawUrl)
    ? "nanobot"
    : rawUrl === "about:blank"
      ? "Новая вкладка"
      : active?.title || displayUrl || "nanobot";
  return {
    type: "state",
    activeId: active?.id || null,
    url: displayUrl,
    title: displayTitle,
    viewport,
    mode: viewMode,
    tabs: targets.map((t) => {
      const url = t.url || "";
      const title = isWelcomeUrl(url)
        ? "nanobot"
        : url === "about:blank"
          ? "Новая вкладка"
          : t.title || url || "Новая вкладка";
      return {
        id: t.id,
        title,
        url: isBlankOrWelcomeUrl(url) ? "" : url,
      };
    }),
  };
}

async function syncTargetsAndState(forceReconnect = false) {
  let targets = await listPageTargets();
  if (targets.length === 0) {
    const created = await createWelcomeTab().catch(() => null);
    if (created) {
      targets = await listPageTargets();
    }
  }
  if (targets.length === 0) return null;

  const hadKnownTabs = knownTabIds.size > 0;
  const currentIds = new Set(targets.map((t) => t.id));
  const newTabs = hadKnownTabs ? targets.filter((t) => !knownTabIds.has(t.id)) : [];
  knownTabIds = currentIds;

  let chosen = targets.find((t) => t.id === activeTargetId) || null;
  if (!chosen) {
    // On initial connect or after active tab closure, prefer a real page tab over welcome/blank.
    chosen = targets.find((t) => !isBlankOrWelcomeUrl(t.url)) || targets[0];
    forceReconnect = true;
  } else if (newTabs.length > 0 && targets.length > 1) {
    // Follow newly opened agent tabs automatically when they appear.
    chosen = newTabs[0];
    forceReconnect = true;
  }

  if (chosen && (forceReconnect || chosen.id !== activeTargetId || !cdpReady)) {
    await connectTarget(chosen);
  }

  const state = buildState(targets);
  lastStateObj = state;
  const json = JSON.stringify(state);
  if (json !== lastStateJson || forceReconnect) {
    lastStateJson = json;
    broadcast(state);
  }
  return state;
}

function ensurePolling() {
  if (pollTimer || clients.size === 0) return;
  pollTimer = setInterval(() => {
    if (clients.size === 0) {
      clearInterval(pollTimer);
      pollTimer = null;
      return;
    }
    syncTargetsAndState(false).catch(() => {});
  }, 1000);
}

function normalizeUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return WELCOME_URL;
  if (/^(https?|about|data|file):/i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}([:/?#]|$)/i.test(trimmed) || /^localhost([:/]|$)/i.test(trimmed) || /^\d{1,3}(\.\d{1,3}){3}([:/?#]|$)/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
}

function computeViewport(meta) {
  const w = Number(meta?.width) || 1280;
  const h = Number(meta?.height) || 800;
  const mode = meta?.mode === "desktop" ? "desktop" : "fit";
  if (mode === "desktop") {
    return {
      width: 1280,
      height: Math.min(1800, Math.max(480, Math.round(1280 * (h / w)))),
    };
  }
  return {
    width: Math.min(1920, Math.max(360, Math.round(w))),
    height: Math.min(1400, Math.max(320, Math.round(h))),
  };
}

function pickOwnerClient() {
  if (ownerClient && clients.has(ownerClient)) {
    const ownerMeta = clientMeta.get(ownerClient);
    if (ownerMeta && ownerMeta.visible !== false) return ownerClient;
  }
  let bestVisible = null;
  let bestVisibleTs = -1;
  let bestAny = null;
  let bestAnyTs = -1;
  for (const ws of clients) {
    if (ws.readyState !== 1) continue;
    const meta = clientMeta.get(ws);
    const ts = meta?.lastActiveAt || 0;
    if (meta?.visible !== false && ts >= bestVisibleTs) {
      bestVisible = ws;
      bestVisibleTs = ts;
    }
    if (ts >= bestAnyTs) {
      bestAny = ws;
      bestAnyTs = ts;
    }
  }
  return bestVisible || bestAny;
}

function applyOwnerViewport(immediate = false) {
  const owner = pickOwnerClient();
  if (!owner) return;
  ownerClient = owner;
  const meta = clientMeta.get(owner);
  if (!meta) return;

  const nextMode = meta.mode === "desktop" ? "desktop" : "fit";
  const nextVp = computeViewport(meta);
  const modeChanged = nextMode !== viewMode;
  const sizeChanged = nextVp.width !== viewport.width || nextVp.height !== viewport.height;
  if (!modeChanged && !sizeChanged) return;

  viewMode = nextMode;
  viewport = nextVp;
  if (lastStateObj) {
    lastStateObj = { ...lastStateObj, viewport, mode: viewMode };
    lastStateJson = JSON.stringify(lastStateObj);
    broadcast(lastStateObj);
  }

  clearTimeout(resizeTimer);
  const runApply = async () => {
    await applyMetricsAndScreencast().catch(() => {});
    lastStateJson = "";
    await syncTargetsAndState(false).catch(() => {});
  };
  if (immediate) {
    void runApply();
  } else {
    resizeTimer = setTimeout(() => {
      void runApply();
    }, 120);
  }
}

function markClientActive(ws) {
  const meta = clientMeta.get(ws);
  if (!meta) return;
  meta.visible = true;
  meta.lastActiveAt = Date.now();
  ownerClient = ws;
}

async function handleClientMessage(ws, raw) {
  let msg;
  try {
    msg = JSON.parse(String(raw));
  } catch {
    return;
  }
  if (!msg || typeof msg.type !== "string") return;

  const meta = clientMeta.get(ws) || {
    width: 1280,
    height: 800,
    mode: viewMode,
    visible: true,
    lastActiveAt: Date.now(),
  };
  clientMeta.set(ws, meta);

  switch (msg.type) {
    case "focus": {
      if (msg.mode === "fit" || msg.mode === "desktop") meta.mode = msg.mode;
      const w = Number(msg.width);
      const h = Number(msg.height);
      if (Number.isFinite(w) && Number.isFinite(h) && w >= 50 && h >= 50) {
        meta.width = w;
        meta.height = h;
      }
      if (typeof msg.visible === "boolean") meta.visible = msg.visible;
      markClientActive(ws);
      applyOwnerViewport(true);
      break;
    }
    case "resize": {
      if (msg.mode === "fit" || msg.mode === "desktop") {
        meta.mode = msg.mode;
      }
      const w = Number(msg.width ?? meta.width);
      const h = Number(msg.height ?? meta.height);
      if (!Number.isFinite(w) || !Number.isFinite(h) || w < 50 || h < 50) return;
      meta.width = w;
      meta.height = h;
      if (typeof msg.visible === "boolean") {
        meta.visible = msg.visible;
      }
      const prevOwnerMeta = ownerClient ? clientMeta.get(ownerClient) : null;
      if (
        !ownerClient ||
        !clients.has(ownerClient) ||
        ownerClient === ws ||
        msg.force === true ||
        prevOwnerMeta?.visible === false
      ) {
        meta.lastActiveAt = Date.now();
        ownerClient = ws;
      }
      applyOwnerViewport(Boolean(msg.force));
      break;
    }
    case "mouse": {
      markClientActive(ws);
      if (!cdpReady) return;
      const params = {
        type: msg.eventType,
        x: Math.round(Number(msg.x) || 0),
        y: Math.round(Number(msg.y) || 0),
        modifiers: Number(msg.modifiers) || 0,
      };
      if (msg.button) params.button = msg.button;
      if (Number.isFinite(msg.buttons)) params.buttons = Number(msg.buttons);
      if (Number.isFinite(msg.clickCount)) params.clickCount = Number(msg.clickCount);
      if (msg.eventType === "mouseWheel") {
        params.deltaX = Number(msg.deltaX) || 0;
        params.deltaY = Number(msg.deltaY) || 0;
      }
      sendCdp("Input.dispatchMouseEvent", params).catch(() => {});
      break;
    }
    case "insertText": {
      markClientActive(ws);
      if (!cdpReady || typeof msg.text !== "string" || !msg.text) return;
      sendCdp("Input.insertText", { text: msg.text }).catch(() => {});
      break;
    }
    case "key": {
      markClientActive(ws);
      if (!cdpReady) return;
      const params = {
        type: msg.eventType,
        key: String(msg.key || ""),
        code: String(msg.code || ""),
        modifiers: Number(msg.modifiers) || 0,
        windowsVirtualKeyCode: Number(msg.keyCode) || 0,
        nativeVirtualKeyCode: Number(msg.keyCode) || 0,
      };
      if (Array.isArray(msg.commands) && msg.commands.length > 0) {
        params.commands = msg.commands;
      }
      sendCdp("Input.dispatchKeyEvent", params).catch(() => {});
      break;
    }
    case "navigate": {
      markClientActive(ws);
      if (!cdpReady) return;
      const targetUrl = normalizeUrl(msg.url);
      await sendCdp("Page.navigate", { url: targetUrl }).catch(() => {});
      setTimeout(() => {
        syncTargetsAndState(false).catch(() => {});
        captureAndBroadcastFrame().catch(() => {});
      }, 250);
      break;
    }
    case "back":
    case "forward": {
      markClientActive(ws);
      if (!cdpReady) return;
      try {
        const hist = await sendCdp("Page.getNavigationHistory");
        const delta = msg.type === "back" ? -1 : 1;
        const idx = Number(hist?.currentIndex) + delta;
        const entry = Array.isArray(hist?.entries) ? hist.entries[idx] : null;
        if (entry && entry.id !== undefined) {
          await sendCdp("Page.navigateToHistoryEntry", { entryId: entry.id });
          setTimeout(() => {
            syncTargetsAndState(false).catch(() => {});
            captureAndBroadcastFrame().catch(() => {});
          }, 250);
        }
      } catch {}
      break;
    }
    case "reload": {
      markClientActive(ws);
      if (!cdpReady) return;
      await sendCdp("Page.reload").catch(() => {});
      setTimeout(() => {
        syncTargetsAndState(false).catch(() => {});
        captureAndBroadcastFrame().catch(() => {});
      }, 250);
      break;
    }
    case "newTab": {
      markClientActive(ws);
      const created = await createWelcomeTab().catch(() => null);
      if (created?.id) {
        activeTargetId = created.id;
        lastFrame = null;
        await fetch(`${CDP_BASE}/json/activate/${encodeURIComponent(created.id)}`).catch(() => {});
        await syncTargetsAndState(true);
        setTimeout(() => {
          captureAndBroadcastFrame().catch(() => {});
        }, 180);
      }
      break;
    }
    case "selectTab": {
      markClientActive(ws);
      const id = String(msg.id || "");
      if (!id) return;
      const targets = await listPageTargets();
      const target = targets.find((t) => t.id === id);
      if (target) {
        await fetch(`${CDP_BASE}/json/activate/${encodeURIComponent(id)}`).catch(() => {});
        await connectTarget(target);
        lastStateJson = "";
        await syncTargetsAndState(false);
        setTimeout(() => {
          captureAndBroadcastFrame().catch(() => {});
        }, 150);
      }
      break;
    }
    case "closeTab": {
      markClientActive(ws);
      const id = String(msg.id || "");
      if (!id) return;
      const targets = await listPageTargets();
      if (targets.length <= 1) {
        const sole = targets[0];
        if (sole) {
          if (activeTargetId !== sole.id || !cdpReady) {
            await connectTarget(sole);
          }
          if (cdpReady) {
            lastFrame = null;
            await sendCdp("Page.navigate", { url: WELCOME_URL }).catch(() => {});
          }
        }
        lastStateJson = "";
        setTimeout(() => {
          syncTargetsAndState(false).catch(() => {});
          captureAndBroadcastFrame().catch(() => {});
        }, 200);
        break;
      }
      const nextTarget = activeTargetId === id ? targets.find((t) => t.id !== id) : null;
      await fetch(`${CDP_BASE}/json/close/${encodeURIComponent(id)}`).catch(() => {});
      knownTabIds.delete(id);
      if (nextTarget) {
        await fetch(`${CDP_BASE}/json/activate/${encodeURIComponent(nextTarget.id)}`).catch(() => {});
        await connectTarget(nextTarget);
      }
      lastStateJson = "";
      setTimeout(() => {
        syncTargetsAndState(false).catch(() => {});
        captureAndBroadcastFrame().catch(() => {});
      }, 120);
      break;
    }
  }
}

const server = http.createServer((req, res) => {
  const reqPath = (req.url || "/").split("?")[0];
  if (reqPath === "/health") {
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end('{"ok":true}');
    return;
  }
  if (reqPath === "/welcome") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    res.end(WELCOME_HTML);
    return;
  }
  if (reqPath === "/" || reqPath === "/vnc.html" || reqPath === "/index.html") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    res.end(INDEX_HTML);
    return;
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
});

const wss = new WebSocketServer({ server, path: "/ws" });
wss.on("connection", (ws) => {
  clients.add(ws);
  clientMeta.set(ws, {
    width: viewport.width,
    height: viewport.height,
    mode: viewMode,
    visible: true,
    lastActiveAt: Date.now(),
  });
  if (!ownerClient || !clients.has(ownerClient)) {
    ownerClient = ws;
  }
  ensurePolling();

  ws.on("message", (data) => {
    handleClientMessage(ws, data).catch(() => {});
  });

  ws.on("close", () => {
    clients.delete(ws);
    clientMeta.delete(ws);
    if (ownerClient === ws) {
      ownerClient = null;
    }
    if (clients.size === 0) {
      stopScreencastIfIdle().catch(() => {});
    } else {
      applyOwnerViewport(true);
    }
  });

  if (lastStateObj) {
    sendJson(ws, lastStateObj);
  }
  if (lastFrame && lastFrame.targetId === activeTargetId) {
    sendJson(ws, {
      type: "frame",
      data: lastFrame.data,
      width: lastFrame.width,
      height: lastFrame.height,
    });
  }

  (async () => {
    try {
      const state = await syncTargetsAndState(false);
      if (state && ws.readyState === 1) {
        sendJson(ws, state);
      }
      if (cdpReady && !screencastRunning) {
        await applyMetricsAndScreencast();
      }
      if (cdpReady && (!lastFrame || lastFrame.targetId !== activeTargetId)) {
        await captureAndBroadcastFrame();
      } else if (lastFrame && lastFrame.targetId === activeTargetId && ws.readyState === 1) {
        sendJson(ws, {
          type: "frame",
          data: lastFrame.data,
          width: lastFrame.width,
          height: lastFrame.height,
        });
      }
    } catch (err) {
      log("initial sync failed:", err.message);
    }
  })();
});

server.listen(VIEWER_PORT, "0.0.0.0", () => {
  log(`listening on 0.0.0.0:${VIEWER_PORT}, bridging CDP ${CDP_BASE}`);
});
