param()

$combatDir  = "c:\Users\Ramon\Documents\robloxprojects\RiceShippuden\src\server\combat"
$utilImport = "server/combat/CombatUtil"

$allSymbols = @(
    "debrisAddItem", "getCharacter", "emitVfx", "spawnVfx",
    "playSwingSound", "createComboLock", "comboDuration",
    "openTrueBlockWindow", "getOrCreateAirComboVel", "heartbeatLoop"
)

$skip = @("CombatUtil.ts")

$files = Get-ChildItem -Path $combatDir -Filter "*.ts" |
         Where-Object { $skip -notcontains $_.Name }

$processed = 0
$skipped   = 0
$errors    = 0

foreach ($file in $files) {
    try {
        $content  = [System.IO.File]::ReadAllText($file.FullName, [System.Text.Encoding]::UTF8)
        $original = $content

        # -- Step 1: Strip ALL existing CombatUtil import blocks (multi-line) --
        $content = [regex]::Replace(
            $content,
            '(?ms)import\s*\{[^}]*\}\s*from\s*"server/combat/CombatUtil"\s*;?\s*\r?\n?',
            ""
        )

        # -- Step 2: Strip getCharacter definition (any param signature) --
        # Matches: function getCharacter(...): Model { ... }
        $content = [regex]::Replace(
            $content,
            '(?ms)^function getCharacter\([^)]*\)[^{]*\{[^}]+\}\s*\r?\n(\s*\r?\n)?',
            ""
        )

        # -- Step 3: Strip debrisAddItem / addItem / addDebris (any param name) --
        # Matches single-level braces only (simple one-liner body)
        $content = [regex]::Replace(
            $content,
            '(?ms)^function (?:debrisAddItem|addItem|addDebris)\([^)]+\)[^{]*\{[^}]+\}\s*\r?\n(\s*\r?\n)?',
            ""
        )

        # -- Step 4: Strip emitVfx definition (nested braces — manual bracket matching via regex trick) --
        # Match 2 levels deep: outer { ... inner { ... } ... }
        $content = [regex]::Replace(
            $content,
            '(?ms)^function emitVfx\([^)]*\)[^{]*\{(?:[^{}]|\{[^{}]*\})*\}\s*\r?\n(\s*\r?\n)?',
            ""
        )

        # -- Step 5: Rename old aliases --
        $content = $content -replace '\baddDebris\b', 'debrisAddItem'

        # -- Step 6: Fix any remaining merged import lines --
        $content = [regex]::Replace(
            $content,
            '(from\s*"[^"]+"\s*;)(import\b)',
            ('$1' + [char]10 + '$2')
        )

        # -- Step 7: Collapse 3+ blank lines --
        $content = [regex]::Replace($content, '(\r?\n){3,}', ([char]10 + [char]10))

        # -- Step 8: Determine which CombatUtil symbols are used --
        $usedSymbols = [System.Collections.Generic.List[string]]@()
        foreach ($sym in $allSymbols) {
            if ([regex]::IsMatch($content, "(?<!\bfunction\s)\b$sym\b") -and -not $usedSymbols.Contains($sym)) {
                $usedSymbols.Add($sym)
            }
        }

        if ($usedSymbols.Count -eq 0) {
            if ($content -ne $original) {
                [System.IO.File]::WriteAllText($file.FullName, $content, [System.Text.Encoding]::UTF8)
                Write-Host "  CLEANED (no util): $($file.Name)" -ForegroundColor Yellow
                $processed++
            } else {
                Write-Host "  SKIP: $($file.Name)" -ForegroundColor DarkGray
                $skipped++
            }
            continue
        }

        # -- Step 9: Build the single clean import block --
        $sorted   = @($usedSymbols | Sort-Object -Unique)
        $symLines = ($sorted | ForEach-Object { "    $_," }) -join ([char]10)
        $importBlock = "import {" + [char]10 + $symLines + [char]10 + '} from "' + $utilImport + '";'

        # -- Step 10: Insert after the last existing import line --
        $lines   = $content -split '\n'
        $lastIdx = -1
        for ($i = 0; $i -lt $lines.Count; $i++) {
            if ($lines[$i] -match '^\s*import\s') {
                $lastIdx = $i
            }
        }

        if ($lastIdx -ge 0) {
            $before  = ($lines[0..$lastIdx] -join [char]10)
            $after   = ($lines[($lastIdx + 1)..($lines.Count - 1)] -join [char]10)
            $content = $before + [char]10 + $importBlock + [char]10 + $after
        } else {
            $content = $importBlock + [char]10 + [char]10 + $content
        }

        # Final cleanup
        $content = [regex]::Replace($content, '(\r?\n){3,}', ([char]10 + [char]10))
        $content = $content.TrimStart()

        if ($content -ne $original) {
            [System.IO.File]::WriteAllText($file.FullName, $content, [System.Text.Encoding]::UTF8)
            Write-Host "  OK: $($file.Name)  ->  [$($sorted -join ', ')]" -ForegroundColor Green
            $processed++
        } else {
            Write-Host "  UNCHANGED: $($file.Name)" -ForegroundColor DarkGray
            $skipped++
        }
    }
    catch {
        Write-Host "  ERROR: $($file.Name) -> $_" -ForegroundColor Red
        $errors++
    }
}

Write-Host ""
Write-Host "Complete: Fixed=$processed  Skipped=$skipped  Errors=$errors" -ForegroundColor White
