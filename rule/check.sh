#!/bin/sh
# Gives every language the same text and compares what it prints with diff, a tool from 1974.
# A language that is not installed is skipped here, but counts as a failure in CI.
cd "$(dirname "$0")" || exit 1
work=$(mktemp -d) && trap 'rm -rf "$work"' EXIT
node messy-days.ts > "$work/messy-days.txt" || exit 1

agrees() {
  name=$1; shift
  if ! command -v "$1" > /dev/null; then
    echo "skipped  $name: $1 is not installed"
    [ -z "$CI" ]; return
  fi
  for text in examples.txt "$work/messy-days.txt"; do
    if ! "$@" < "$text" | diff "$text" - > "$work/$1.diff"; then
      echo "DIFFERS  $name on $(basename "$text")"; head -20 "$work/$1.diff"
      return 1
    fi
  done
  echo "agrees   $name"
}

agrees Python python3 timecard.py & python=$!
agrees PHP php timecard.php & php=$!
agrees Java java Timecard.java & java=$!
agrees C# dotnet run timecard.cs & csharp=$!

failed=0
for language in $python $php $java $csharp; do wait "$language" || failed=1; done
exit $failed
