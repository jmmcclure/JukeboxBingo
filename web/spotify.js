// Spotify Web API client using Authorization Code + PKCE (no client secret).
(function (root) {
  const AUTH = "https://accounts.spotify.com";
  const API = "https://api.spotify.com/v1";
  const SCOPES = "user-read-playback-state user-modify-playback-state streaming user-read-email user-read-private";
  const store = {
    get: (k) => localStorage.getItem("jb." + k),
    set: (k, v) => (v == null ? localStorage.removeItem("jb." + k) : localStorage.setItem("jb." + k, v)),
  };
  // The app's own URL (works at http://127.0.0.1:8888/ and under a GitHub Pages subpath).
  const appBase = () => location.origin + location.pathname.replace(/[^/]*$/, "");
  const redirectUri = appBase;
  const clientId = () => store.get("clientId") || (root.JB_CONFIG && root.JB_CONFIG.clientId) || "";
  const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

  async function login() {
    if (!clientId()) throw new Error("Enter your Spotify Client ID in Settings first.");
    const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
    store.set("verifier", verifier);
    const challenge = b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
    const q = new URLSearchParams({
      client_id: clientId(), response_type: "code", redirect_uri: redirectUri(),
      scope: SCOPES, code_challenge_method: "S256", code_challenge: challenge,
    });
    location.assign(`${AUTH}/authorize?${q}`);
  }

  async function tokenRequest(params) {
    const r = await fetch(`${AUTH}/api/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(params),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error_description || j.error || `Sign-in failed (${r.status})`);
    store.set("access", j.access_token);
    store.set("expires", String(Date.now() + (j.expires_in - 60) * 1000));
    if (j.refresh_token) store.set("refresh", j.refresh_token);
  }

  // Returns true when this page load was the OAuth redirect.
  async function handleCallback() {
    const q = new URLSearchParams(location.search);
    if (!q.has("code") && !q.has("error")) return false;
    history.replaceState(null, "", appBase());
    if (q.get("error")) throw new Error(`Spotify sign-in was cancelled (${q.get("error")}).`);
    await tokenRequest({
      grant_type: "authorization_code", code: q.get("code"), redirect_uri: redirectUri(),
      client_id: clientId(), code_verifier: store.get("verifier"),
    });
    store.set("verifier", null);
    return true;
  }

  async function token() {
    if (store.get("access") && Date.now() < Number(store.get("expires"))) return store.get("access");
    if (!store.get("refresh")) throw new Error("Not signed in to Spotify.");
    await tokenRequest({ grant_type: "refresh_token", refresh_token: store.get("refresh"), client_id: clientId() });
    return store.get("access");
  }

  async function api(method, path, body) {
    const r = await fetch(API + path, {
      method,
      headers: { Authorization: `Bearer ${await token()}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await r.text();
    let j = null;
    try { j = text ? JSON.parse(text) : null; } catch { /* some player endpoints return empty or plain bodies */ }
    if (!r.ok) throw new Error((j && j.error && j.error.message) || `Spotify error ${r.status}`);
    return j;
  }

  const devices = async () => ((await api("GET", "/me/player/devices")) || {}).devices || [];
  const me = () => api("GET", "/me");
  const play = (deviceId, uri, positionMs) =>
    api("PUT", `/me/player/play?device_id=${encodeURIComponent(deviceId)}`, { uris: [uri], position_ms: positionMs });
  const pause = (deviceId) => api("PUT", `/me/player/pause?device_id=${encodeURIComponent(deviceId)}`).catch(() => null);

  // Resolves once Spotify reports the clip is actually playing, so the countdown matches what people hear.
  // Spotify's TV app ignores position_ms and starts at 0:00, so it also needs a seek.
  async function waitUntilPlaying(deviceId, uri, positionMs, timeoutMs = 8000) {
    const end = Date.now() + timeoutMs;
    let sought = false;
    while (Date.now() < end) {
      const s = await api("GET", "/me/player").catch(() => null);
      if (s && s.is_playing && s.item && s.item.uri === uri) {
        if (s.progress_ms >= positionMs - 1500) return;
        if (!sought) {
          await api("PUT", `/me/player/seek?position_ms=${positionMs}&device_id=${encodeURIComponent(deviceId)}`);
          sought = true;
        }
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    throw new Error("Spotify didn't start playing. Check the speaker and try Replay.");
  }

  // Optional: make this screen itself a Spotify Connect speaker (desktop browsers only; Spotify refuses
  // to license songs to the Shield app's WebView).
  let local = null;
  function startLocalPlayer(onReady) {
    if (local || !store.get("refresh")) return;
    root.onSpotifyWebPlaybackSDKReady = () => {
      local = new root.Spotify.Player({ name: "Jukebox Bingo (this screen)", getOAuthToken: (cb) => token().then(cb), volume: 0.9 });
      local.addListener("ready", ({ device_id }) => onReady(device_id));
      ["initialization_error", "authentication_error", "account_error", "playback_error"].forEach((type) =>
        local.addListener(type, ({ message }) => console.error(`Spotify player ${type}: ${message}`)));
      local.connect();
    };
    const s = document.createElement("script");
    s.src = "https://sdk.scdn.co/spotify-player.js";
    document.head.appendChild(s);
  }
  const activateLocal = () => local && local.activateElement && local.activateElement();

  function signOut() { ["access", "expires", "refresh"].forEach((k) => store.set(k, null)); }
  const signedIn = () => !!store.get("refresh");

  root.Spotify_ = { login, handleCallback, devices, me, play, pause, waitUntilPlaying, startLocalPlayer, activateLocal, signOut, signedIn, clientId, store, redirectUri };
})(this);
