#!/usr/bin/env bash
# Asks for the SMTP password (not shown while typing) and writes it into .env.
set -euo pipefail
cd "$(dirname "$0")"
umask 077
read -rsp "SMTP password: " pass </dev/tty
echo
[ -n "$pass" ] || { echo "Nothing typed, .env left as it was." >&2; exit 1; }
# Single quotes make Compose take the value literally ($, #, spaces); a quote inside is escaped.
quote="'"
escaped="\\'"
value=${pass//"$quote"/"$escaped"}
grep -v '^SMTP_PASS=' .env > .env.new
printf "SMTP_PASS='%s'\n" "$value" >> .env.new
mv .env.new .env
echo "Saved."
