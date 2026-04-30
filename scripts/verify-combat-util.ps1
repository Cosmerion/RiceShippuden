$dir = "c:\Users\Ramon\Documents\robloxprojects\RiceShippuden\src\server\combat"
$results = Get-ChildItem "$dir\*.ts" | Where-Object { $_.Name -ne "CombatUtil.ts" } | ForEach-Object {
    $c = Get-Content $_.FullName -Raw
    $hasImport  = $c -match 'from "server/combat/CombatUtil"'
    $hasOldGetChar   = $c -match '(?m)^function getCharacter\('
    $hasOldDebris    = $c -match '(?m)^function debrisAddItem\(|^function addDebris\(|^function addItem\('
    $hasOldEmitVfx   = $c -match '(?m)^function emitVfx\('
    $problem = (-not $hasImport) -or $hasOldGetChar -or $hasOldDebris -or $hasOldEmitVfx
    [PSCustomObject]@{
        File      = $_.Name
        Import    = if ($hasImport) { "OK" } else { "MISSING" }
        OldGetCh  = if ($hasOldGetChar)  { "YES" } else { "-" }
        OldDebris = if ($hasOldDebris)   { "YES" } else { "-" }
        OldEmit   = if ($hasOldEmitVfx)  { "YES" } else { "-" }
        Status    = if ($problem) { "NEEDS WORK" } else { "CLEAN" }
    }
}

$results | Format-Table -AutoSize
$problems = $results | Where-Object { $_.Status -eq "NEEDS WORK" }
Write-Host "`n$($results.Count) files checked. $($problems.Count) need attention." -ForegroundColor $(if ($problems.Count -eq 0) { "Green" } else { "Yellow" })
