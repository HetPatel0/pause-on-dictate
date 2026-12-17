#!/usr/bin/env python3
"""Browser native messaging host for pause-on-dictate.

The browser starts this for each message from the extension. It reads one
message, {"source": "meet", "on": true, "detail": "...", "action": "stop"?},
passes it to the running pause-on-dictate service through its FIFO, saves it for
`pause-on-dictate doctor`, replies {"ok": ...} and exits.
"""
import json
import os
import re
import struct
import sys
import time

RUNDIR = os.environ.get("XDG_RUNTIME_DIR") or f"/tmp/pause-on-dictate-{os.getuid()}"


def reply(obj):
    data = json.dumps(obj).encode()
    sys.stdout.buffer.write(struct.pack("=I", len(data)) + data)
    sys.stdout.buffer.flush()


def save_status(msg):
    try:
        path = os.path.join(RUNDIR, "pause-on-dictate.extension-status")
        with open(path + ".tmp", "w") as f:
            json.dump({"time": time.time(), "on": msg["on"],
                       "detail": str(msg.get("detail", ""))[:100]}, f)
        os.replace(path + ".tmp", path)
    except OSError:
        pass


def main():
    raw = sys.stdin.buffer.read(4)
    if len(raw) < 4:
        return
    (length,) = struct.unpack("=I", raw)
    msg = json.loads(sys.stdin.buffer.read(length) or b"{}")

    source, on = msg.get("source"), msg.get("on")
    if not (isinstance(source, str) and re.fullmatch(r"[a-z0-9_-]+", source)
            and isinstance(on, bool)):
        return reply({"ok": False, "error": "bad message"})
    # "stop": pause and never resume (the extension's "Stop when I talk" mode).
    verb = "stop" if on and msg.get("action") == "stop" else ("on" if on else "off")
    if source != "doctor":
        save_status(msg)
    try:
        # O_NONBLOCK: fail at once (ENXIO) instead of hanging if the service is down.
        fd = os.open(os.path.join(RUNDIR, "pause-on-dictate.fifo"), os.O_WRONLY | os.O_NONBLOCK)
        os.write(fd, f"{source} {verb}\n".encode())
        os.close(fd)
        reply({"ok": True})
    except OSError as e:
        reply({"ok": False, "error": f"pause-on-dictate not running ({e.strerror})"})


if __name__ == "__main__":
    main()
