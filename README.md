# pause-on-dictate

Pauses your music while you talk. Resumes it after.

Needs Linux with systemd and PipeWire or PulseAudio.

## Install

```bash
sudo apt install playerctl pulseaudio-utils build-essential python3   # Debian, Ubuntu
sudo dnf install playerctl pulseaudio-utils gcc make python3          # Fedora
sudo pacman -S playerctl libpulse base-devel python                   # Arch

git clone https://github.com/soham901/pause-on-dictate.git
cd pause-on-dictate
make install
sudo usermod -aG input "$USER"   # then log out and in
```

The last command lets it read your shortcut. To skip it, set `DETECT=mic`.

## Use

Press your dictation shortcut (`Ctrl+Shift+X`). Music stops. Press again, it resumes.

## Browser extension (optional)

For Google Meet, and for resuming more than one tab.

```bash
pause-on-dictate setup
```

Works with Chrome, Chromium, Brave, Edge, Vivaldi and Helium.

Click the extension icon to choose:

| Option | What happens |
|---|---|
| Pause the music | Unmute pauses. Mute resumes. |
| Stop the music | Unmute stops. It stays off. |
| Also when others speak | Same, when anyone in the call talks. |

## Settings

File: `~/.config/pause-on-dictate.conf` ([example](pause-on-dictate.conf.example)).
Then run `systemctl --user restart pause-on-dictate`.

| Setting | Default | Meaning |
|---|---|---|
| `TOGGLE_KEY` | `ctrl+shift+x` | Dictation shortcut |
| `CANCEL_KEY` | `esc` | Cancel key, or `none` |
| `FADE_MS` | `400` | Fade time, `0` for none |
| `DETECT` | `keys` | `keys`, `mic`, `hex` or `none` |

[Hex](https://anoma.ly/hex) shortcuts are picked up automatically.

## Scripts

```bash
pause-on-dictate signal call on     # pause
pause-on-dictate signal call off    # resume
pause-on-dictate signal call stop   # stop for good
```

## Help

```bash
pause-on-dictate doctor                    # find problems
journalctl --user -u pause-on-dictate -f   # logs
make uninstall                             # remove
```

MIT License
