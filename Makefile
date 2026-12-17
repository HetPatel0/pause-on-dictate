PREFIX      ?= $(HOME)/.local
BINDIR      ?= $(PREFIX)/bin
UNITDIR     ?= $(HOME)/.config/systemd/user
CC          ?= gcc
CFLAGS      ?= -O2 -Wall -Wextra
INPUT_CODES ?= /usr/include/linux/input-event-codes.h

all: hotkey-watch

# Table of every KEY_* name, so any key can be used in a key binding.
keynames.h: $(INPUT_CODES)
	sed -n 's/^#define KEY_\([A-Z0-9_]*\)[[:space:]].*/\1/p' $< \
	  | grep -vxE 'MAX|CNT|RESERVED' \
	  | awk '{ printf "{\"%s\", KEY_%s},\n", tolower($$1), $$1 }' > $@

hotkey-watch: hotkey-watch.c keynames.h
	$(CC) $(CFLAGS) -o $@ hotkey-watch.c

install: hotkey-watch
	install -Dm755 hotkey-watch $(BINDIR)/hotkey-watch
	install -Dm755 dictation-media-pause $(BINDIR)/dictation-media-pause
	install -Dm644 dictation-media-pause.service $(UNITDIR)/dictation-media-pause.service
	systemctl --user daemon-reload
	@echo "Installed. Enable with: systemctl --user enable --now dictation-media-pause"

uninstall:
	-systemctl --user disable --now dictation-media-pause
	rm -f $(BINDIR)/hotkey-watch $(BINDIR)/dictation-media-pause \
	      $(UNITDIR)/dictation-media-pause.service
	-systemctl --user daemon-reload

clean:
	rm -f hotkey-watch keynames.h

.PHONY: all install uninstall clean
