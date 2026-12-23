#!/usr/bin/env bash
# Install brand-promo as a Claude Code skill (copies it to ~/.claude/skills/brand-promo) so it works from any folder.
src="$(cd "$(dirname "$0")" && pwd)/brand-promo"; dst="$HOME/.claude/skills/brand-promo"
mkdir -p "$HOME/.claude/skills"
if [ -d "$dst" ]; then echo "$dst already exists; files with the same name will be overwritten (back up any lessons you wrote into methods/ first)"; read -p 'Press Enter to continue, Ctrl+C to cancel' _; fi
cp -R "$src/." "$dst/"
echo "Installed: $dst"
echo "Claude installs the rendering tools inside engine/ the first time you make a film. To do it now: bash \"$dst/engine/install.sh\""
