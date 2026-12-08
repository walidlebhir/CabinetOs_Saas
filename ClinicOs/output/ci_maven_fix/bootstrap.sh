# Retry only Maven installation, never compilation or test failures.
for attempt in 1 2 3; do
  if timeout 90s bash mvnw -B --version; then
    exit 0
  fi
  if [ "$attempt" -lt 3 ]; then
    echo "::warning::Maven bootstrap failed (attempt ${attempt}/3). Retrying..."
    sleep "$((attempt * 5))"
  fi
done
echo "::error::Maven could not be installed after 3 attempts. See the download error above."
exit 1
