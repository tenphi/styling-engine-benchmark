#!/bin/sh
# `netns.sh up <file>`: creates a network namespace kept by <file>, with only a
# loopback, up. `netns.sh down <file>`: removes it.
set -eu
file=$2
case $1 in
  up)
    touch "$file"
    unshare --net="$file" true
    # No `ip` here: raise the loopback with the SIOCSIFFLAGS ioctl.
    nsenter --net="$file" -- python3 -I -c '
import fcntl, socket, struct
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
flags = struct.unpack("16sH", fcntl.ioctl(s, 0x8913, struct.pack("16sH", b"lo", 0)))[1]
fcntl.ioctl(s, 0x8914, struct.pack("16sH", b"lo", flags | 1))
'
    ;;
  down)
    umount "$file" 2>/dev/null || true
    rm -f "$file"
    ;;
esac
