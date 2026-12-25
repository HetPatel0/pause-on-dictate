# Install guide for AI agents

You are installing `pod` for the user. It pauses music while they talk. Linux only.

## Steps

1. Run `uname -s`. If it is not `Linux`, stop and tell the user.
2. Tell the user: the installer may use `sudo`, and adds them to the `input`
   group, which lets their programs read the keyboard. Get a yes.
3. Run, as the user (not root):

   ```bash
   curl -fsSL https://raw.githubusercontent.com/easelabs-in/pause-on-dictate/main/install.sh | bash
   ```

   If `sudo` cannot ask for a password in your shell, ask the user to run the
   command above themselves.
4. Run `~/.local/bin/pod doctor`. Apply the `fix:` shown under each `FAIL`.
5. If the installer said to log out, ask the user to, then run step 4 again.
6. Ask if they want the browser extension (Google Meet, several tabs).
   If yes, run `~/.local/bin/pod setup --browser NAME --profile PROFILE`
   (ask which browser and profile; NAME is e.g. `google-chrome`, `helium`).
   The user must click "Load unpacked" themselves. Pass on the printed steps.

## Done when

`pod doctor` shows no `FAIL`, and the user confirms that music stops when they
press their dictation shortcut.
