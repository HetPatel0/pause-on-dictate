#!/usr/bin/env python3
"""Chrome native messaging host for pause-on-dictate.

Chrome starts this for each message from the extension. It reads one message,
{"source": "meet", "on": true}, passes it to the running pause-on-dictate
service through its FIFO, replies {"ok": ...} and exits.
"""
import json
import os
import re
import struct
import sys


def fifo_path():
    runtime = os.environ.get("XDG_RUNTIME_DIR") or f"/tmp/pause-on-dictate-{os.getuid()}"
    return os.path.join(runtime, "pause-on-dictate.fifo")


def reply(obj):
    data = json.dumps(obj).encode()
    sys.stdout.buffer.write(struct.pack("=I", len(data)) + data)
    sys.stdout.buffer.flush()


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
    try:
        # O_NONBLOCK: fail at once (ENXIO) instead of hanging if the service is down.
        fd = os.open(fifo_path(), os.O_WRONLY | os.O_NONBLOCK)
        os.write(fd, f"{source} {'on' if on else 'off'}\n".encode())
        os.close(fd)
        reply({"ok": True})
    except OSError as e:
        reply({"ok": False, "error": f"pause-on-dictate not running ({e.strerror})"})


if __name__ == "__main__":
    main()
