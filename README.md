# pause-on-dictate

Pauses your music while you talk, and resumes it when you're done.

- **Dictation:** press your dictation shortcut (Ctrl+Shift+X by default) and
  the music fades out. Press it again and it fades back in.
- **Google Meet (optional):** unmute and the music pauses. Mute again and it
  resumes. It can do the same when others speak. For client calls, switch the
  extension to "Stop" and the music stops for good.
- **Browsers:** the extension works with Chrome, Chromium, Brave, Edge,
  Vivaldi and Helium.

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
```

That's it for dictation: the service is running and starts at login.

The dictation shortcut is read from the keyboard, so your user needs to be
in the `input` group (log out and back in after adding it):

```bash
sudo usermod -aG input "$USER"
```

The keys aren't grabbed, and only your shortcut is reported. If you'd rather
skip this, set `DETECT=mic` (see below).

### Browser extension (optional)

```bash
pause-on-dictate setup
```

It adds Google Meet support, and lets several playing tabs be paused and
resumed together (without it, a browser can only resume one tab). If you have
more than one browser profile, it asks which to use:

```
 1) Google Chrome: Work
 2) Helium: You
Which profile? [1]
```

It then opens that browser's extensions page, copies the extension folder path
to your clipboard, shows the three clicks to make and confirms once the
extension is installed. To list only one browser, add its name, for example
`--browser helium`.

Click the extension's toolbar button to choose what unmuting does:

- **Pause the music:** it resumes when you mute again. Handy for casual
  calls where you listen most of the time.
- **Stop the music:** it stays off after you mute. Handy for client calls
  where you play music while waiting and want it gone once you say hello.

Tick **Also when others speak** to do the same whenever someone else in the
call talks, even while you're muted. Paused music comes back after about four
seconds of quiet. Anything audible from the call counts, including the sound
of a shared video.

## Something not working?

```bash
pause-on-dictate doctor
```

It checks the service, keyboard access and audio, plus the browser extension
if you installed it, with a fix for anything that fails.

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
pause-on-dictate signal call stop   # pauses and never resumes
```

Watch it live: `journalctl --user -u pause-on-dictate -f`

## Uninstall

```bash
make uninstall
```

MIT License
