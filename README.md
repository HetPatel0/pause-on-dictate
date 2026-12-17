# pause-on-dictate

Pauses your music while you talk, and resumes it when you're done.

- **Dictation:** press your dictation shortcut (Ctrl+Shift+X by default) and
  the music fades out. Press it again and it fades back in.
- **Google Meet:** unmute and the music pauses. Mute again and it resumes.

Only what it paused gets resumed. Works on any Linux desktop with systemd and
PipeWire or PulseAudio, and any player that supports MPRIS (Spotify, browsers,
VLC, mpv, ...).

## Install

Install `playerctl`, `pactl`, `gcc`, `make` and `python3`:

```bash
sudo apt install playerctl pulseaudio-utils build-essential python3   # Debian, Ubuntu
sudo dnf install playerctl pulseaudio-utils gcc make python3          # Fedora
sudo pacman -S playerctl libpulse base-devel python                   # Arch
```

Then:

```bash
git clone https://github.com/soham901/pause-on-dictate.git
cd pause-on-dictate
make install
systemctl --user enable --now pause-on-dictate
```

The dictation shortcut is read from the keyboard, so your user needs to be
in the `input` group (log out and back in after adding it):

```bash
sudo usermod -aG input "$USER"
```

The keys aren't grabbed, and only your shortcut is reported. If you'd rather
skip this, set `DETECT=mic` (see below).

### Google Meet

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and pick `~/.local/share/pause-on-dictate/chrome-extension`.

Works in Chrome, Chromium, Brave, Edge and Vivaldi.

## Configure

Settings go in `~/.config/pause-on-dictate.conf`
(see [the example](pause-on-dictate.conf.example)), then
`systemctl --user restart pause-on-dictate`.

| Setting | Default | |
|---|---|---|
| `TOGGLE_KEY` | `ctrl+shift+x` | Your dictation shortcut, e.g. `super+f9`, `pause` |
| `CANCEL_KEY` | `esc` | Cancels dictation; `none` to disable |
| `FADE_MS` | `400` | Fade length; `0` for none |
| `DETECT` | `keys` | `keys`: shortcut. `mic`: any app recording. `hex`: Hex's log. `none`: signals only |

If you use [Hex](https://anoma.ly/hex), its shortcut is picked up
automatically.

Pause for anything else from your own scripts:

```bash
pause-on-dictate signal call on     # pauses
pause-on-dictate signal call off    # resumes
```

Watch it work: `journalctl --user -u pause-on-dictate -f`

## Uninstall

```bash
make uninstall
```

MIT License
