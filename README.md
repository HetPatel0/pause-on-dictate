# pause-on-dictate

Pause your music while you dictate, and pick it back up when you stop.

It installs a background service called `dictation-media-pause`.

Press your dictation shortcut (Ctrl+Shift+X by default): whatever is playing
fades out and pauses. Press it again: the same players resume and fade back
in. Your dictation tool keeps its shortcut and works as before; this only
watches for it.

Built for Zorin OS and Ubuntu (GNOME, X11 or Wayland). Works with any player
that supports MPRIS (Spotify, browsers, VLC, Rhythmbox, mpv and most others).

## Use cases

- Dictating with music or a podcast playing, without reaching for pause.
- Keeping a video from talking over your voice notes.
- Any speech-to-text tool: [Hex](https://anoma.ly/hex) is supported out of
  the box, others through a key binding or microphone detection.

## How it works

| Mode | Notices dictation by | Cost while idle |
|------|----------------------|-----------------|
| `keys` (default) | Reading the shortcut from the keyboard (`hotkey-watch`, a small C program). Keys are not grabbed. | None: sleeps until a key is pressed |
| `hex` | Following Hex's event log | Low: Hex re-reads its log about 4 times a second |
| `mic` | Seeing your tool open a microphone stream | None: waits for audio-server events |

Only the players it paused are resumed. If you change the volume while
dictating, it fades back in to the new level. If it is stopped mid-fade, it
puts the volume back first.

## Setup

```bash
sudo apt install playerctl pulseaudio-utils build-essential git
git clone https://github.com/soham901/pause-on-dictate.git
cd pause-on-dictate
make install                 # installs to ~/.local/bin and the systemd user dir
systemctl --user enable --now dictation-media-pause
```

`keys` mode reads `/dev/input`, so your user must be in the `input` group:

```bash
id -nG | grep -qw input || { sudo usermod -aG input "$USER"; echo "Log out and back in"; }
```

Being in this group lets programs you run read every keystroke.
`hotkey-watch` reports only your two configured keys and discards the rest.
If you'd rather not grant this, use `DETECT=mic` instead.

Check that it works:

```bash
journalctl --user -u dictation-media-pause -f    # shows "dictation on/off" as you press the key
```

## Configuration

Copy the example and edit it, then restart the service:

```bash
cp dictation-media-pause.conf.example ~/.config/dictation-media-pause.conf
systemctl --user restart dictation-media-pause
```

| Setting | Default | Meaning |
|---------|---------|---------|
| `DETECT` | `keys` | `keys`, `hex` or `mic` |
| `TOGGLE_KEY` | `auto:ctrl+shift+x` | Shortcut that starts and stops dictation |
| `CANCEL_KEY` | `auto:esc` | Key that cancels a dictation; `none` to disable |
| `FADE_MS` | `400` | Fade length in milliseconds; `0` for no fade |
| `DICTATION_MATCH` | common tools | `mic` mode: which recording apps count (regex) |

**Key bindings** are modifiers plus one key, joined by `+`:
`ctrl+shift+x`, `super+f9`, `alt+space`, `pause`. Modifiers are `ctrl`,
`shift`, `alt` and `super`. Keys use Linux key names in lower case (`a`,
`f12`, `space`, `esc`, `kpenter`, ...). Modifiers must match exactly. `auto:`
uses Hex's own shortcut when Hex is installed, so changing it in Hex needs no
change here. Set the binding to match your dictation tool's shortcut.

**Other dictation tools.** In `keys` mode, each press toggles the paused state.
To keep it in sync when a press doesn't take effect (a double tap, or the tool
was closed), define a check in the config. The script calls it once, shortly
after each press:

```bash
dictation_running() { pgrep -f 'nerd-dictation begin' >/dev/null; }
```

For tools that open the microphone only while dictating, `DETECT=mic` needs no
key binding. Run `dictation-media-pause --list` while dictating to see the
app's name for `DICTATION_MATCH`.

## Uninstall

```bash
make uninstall
```

## License

MIT
