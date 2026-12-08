$ErrorActionPreference = 'Stop'
$source = 'C:\Users\PC\Desktop\CabinetOs_Saas\.github\workflows\ci.yaml'
$staging = Join-Path $PSScriptRoot 'ci.yaml'
$current = [IO.File]::ReadAllText($source)
$anchor = @'
      - name: Build and test backend
        run: bash mvnw -B clean verify
'@
$replacement = @'
      - name: Cache Maven distribution
        uses: actions/cache@v5
        with:
          path: ~/.m2/wrapper/dists
          key: ${{ runner.os }}-${{ runner.arch }}-maven-wrapper-${{ hashFiles('ClinicOs/.mvn/wrapper/maven-wrapper.properties') }}

      - name: Bootstrap Maven Wrapper
        timeout-minutes: 5
        env:
          MVNW_VERBOSE: 'true'
        run: |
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

      - name: Build and test backend
        run: bash mvnw -B clean verify
'@
$normalized = $current.Replace("`r`n", "`n")
$anchor = $anchor.Replace("`r`n", "`n")
if (-not $normalized.Contains($anchor)) { throw 'Workflow changed: expected backend step was not found.' }
$updated = $normalized.Replace($anchor,$replacement.Replace("`r`n","`n"))
$encoding = [Text.UTF8Encoding]::new($false)
[IO.File]::WriteAllText($staging,$updated,$encoding)
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'original.sha256'),(Get-FileHash -LiteralPath $source).Hash,$encoding)
$block = $replacement.Substring($replacement.IndexOf('          # Retry')).Split("`n") | Select-Object -SkipLast 4 | ForEach-Object { if ($_.StartsWith('          ')) { $_.Substring(10) } else { $_ } }
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'bootstrap.sh'),(($block -join "`n")+"`n"),$encoding)
Write-Output 'Staged CI fix without changing the original workflow.'
