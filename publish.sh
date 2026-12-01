#!/usr/bin/env bash
# One-command publish: bash publish.sh https://github.com/YOUR-NAME/YOUR-REPO.git
set -e
cd "$(dirname "$0")"
URL="$1"
if [ -z "$URL" ]; then
  echo "Usage: bash publish.sh https://github.com/YOUR-NAME/YOUR-REPO.git"
  echo "(create the empty repo on github.com first; copy its URL from the green Code button)"
  exit 1
fi
if ! git config user.email >/dev/null 2>&1 || ! git config user.name >/dev/null 2>&1; then
  echo "Git needs to know who you are, once. Run these two lines (with your details), then run publish.sh again:"
  echo '  git config --global user.name "Your Name"'
  echo '  git config --global user.email "you@example.com"'
  exit 1
fi
if [ ! -d .git ]; then git init -q -b main; fi
git add -A
git commit -q -m "Tickle" || echo "(nothing new to commit)"
git branch -M main
git remote remove origin 2>/dev/null || true
git remote add origin "$URL"
# if the repo already has history (for example GitHub's initial commit), keep it and add ours on top
if git fetch -q origin main 2>/dev/null; then
  git merge -q origin/main --allow-unrelated-histories -X ours -m "Merge existing repository history" || true
fi
if ! git push -u origin main; then
  echo
  echo "The push failed. If GitHub asked for a password: GitHub no longer accepts account passwords here."
  echo "Easiest fix: install GitHub Desktop (desktop.github.com), sign in, File -> Add Local Repository -> this folder -> Publish repository."
  exit 1
fi
REPO_PATH="${URL%.git}"
REPO_PATH="${REPO_PATH#https://github.com/}"
echo
echo "Pushed. One last click, once only:"
echo "  https://github.com/$REPO_PATH/settings/pages  ->  Source: GitHub Actions"
echo "Then watch https://github.com/$REPO_PATH/actions - when it turns green the game is live at"
echo "  https://${REPO_PATH%%/*}.github.io/${REPO_PATH##*/}/"
