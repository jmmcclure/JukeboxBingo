"""Sign the Android TV app in to Spotify from this PC, so nobody types a password with a remote.

Opens Spotify in your browser, then hands the sign-in to the app over adb. Nothing is saved on the PC.

Usage: python tools/pair_tv.py <client id> <shield ip:port> [path to adb]
Requires: websocket-client, the app built by android/build.ps1, and serve.py stopped
"""
import json, re, subprocess, sys, time, urllib.request

import websocket

from make_playlists import sign_in

SCOPE = "user-read-playback-state user-modify-playback-state streaming user-read-email user-read-private"  # as in web/spotify.js
PACKAGE = "com.jmmcclure.jukeboxbingo"
PORT = 9333


def main(client_id, device, adb="adb"):
    run = lambda *a: subprocess.run([adb, "-s", device, *a], check=True, capture_output=True, text=True).stdout.strip()
    tokens = sign_in(client_id, SCOPE)
    run("shell", "am", "start", "-n", f"{PACKAGE}/.MainActivity")
    time.sleep(6)
    run("forward", f"tcp:{PORT}", f"localabstract:webview_devtools_remote_{run('shell', 'pidof', PACKAGE)}")
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json", timeout=10) as r:
            page = next(t for t in json.load(r) if t["type"] == "page" and "/JukeboxBingo/" in t["url"])
        ws = websocket.create_connection(re.sub(r"//[^/]+", f"//127.0.0.1:{PORT}", page["webSocketDebuggerUrl"]), suppress_origin=True)
        saved = {"clientId": client_id, "refresh": tokens["refresh_token"], "access": tokens["access_token"],
                 "expires": str(int((time.time() + tokens["expires_in"] - 60) * 1000))}
        js = f"""(() => {{
            for (const [k, v] of Object.entries({json.dumps(saved)})) localStorage.setItem("jb." + k, v);
            const s = JSON.parse(localStorage.getItem("jb.settings") || "{{}}");
            localStorage.setItem("jb.settings", JSON.stringify({{ ...s, testMode: false }}));
            setTimeout(() => location.reload(), 100);
            return "ok";
        }})()"""
        ws.send(json.dumps({"id": 1, "method": "Runtime.evaluate", "params": {"expression": js}}))
        reply = json.loads(ws.recv())
        ws.close()
        if reply.get("result", {}).get("result", {}).get("value") != "ok":
            raise SystemExit(f"The TV app did not accept the sign-in: {reply}")
    finally:
        run("forward", "--remove", f"tcp:{PORT}")
    print("The TV app is signed in to Spotify.")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    main(*sys.argv[1:4])
