param([switch]$NormalizedChapterSeven)

$ErrorActionPreference = 'Stop'
$workspace = (Get-Item -LiteralPath (Join-Path $PSScriptRoot '..\..')).FullName
$downloads = Join-Path $env:USERPROFILE 'Downloads'
$resultRoot = Join-Path $PSScriptRoot 'offline\slides'
$decks = @(
    @{ Key = 'ch1'; Path = Join-Path $downloads '1792375739180_Chuong_1_TTTChinh_for_student (2).pptx'; Expected = 35 }
    @{ Key = 'ch2'; Path = Join-Path $downloads '1792375737014_Chuong_2_TTTT_for_student (2).pptx'; Expected = 34 }
    @{ Key = 'ch3'; Path = Join-Path $downloads '1792375736713_Chuong_3_TTNH_for_student (2).pptx'; Expected = 22 }
    @{ Key = 'ch4'; Path = Join-Path $downloads '1792375739149_Chuong_4_TTCK_for_student (2).pptx'; Expected = 34 }
    @{ Key = 'ch5'; Path = Join-Path $downloads '1792375739549_Chuong_5_TTSC_for_student (3).pptx'; Expected = 64 }
    @{ Key = 'ch6'; Path = Join-Path $downloads '1792375736803_Chuong_6_TTTC_KRX_mi_for_student (1).pptx'; Expected = 33 }
    @{ Key = 'ch7'; Path = Join-Path $downloads '1792375737104_Chuong_7_PTDTCK_f_student (1).pptx'; Expected = 68 }
)
$sourceRoot = Join-Path $workspace 'work\sources'
$decks += Get-ChildItem -LiteralPath $sourceRoot -File |
    Where-Object { $_.Extension -in '.ppt', '.pptm' } |
    ForEach-Object { @{ Key = $_.BaseName; Path = $_.FullName; Expected = $null } }

if ($NormalizedChapterSeven) {
    $decks = @(@{ Key = 'ch7-unicode'; Path = Join-Path $PSScriptRoot 'offline\chuong-7-unicode.pptx'; Expected = 68 })
}

$powerPoint = New-Object -ComObject PowerPoint.Application
$powerPoint.AutomationSecurity = 3
foreach ($item in $decks) {
    $destination = Join-Path $resultRoot $item.Key
    New-Item -ItemType Directory -Path $destination -Force | Out-Null
    if ($item.Expected -and (Get-ChildItem -LiteralPath $destination -Filter 'slide-*.png').Count -eq $item.Expected) {
        Write-Output "$($item.Key) $($item.Expected) slides cached"
        continue
    }
    try {
        $presentation = $powerPoint.Presentations.Open($item.Path, -1, 0, 0)
    } catch {
        if ($item.Expected) { throw }
        Write-Warning "Could not open $($item.Key): $_"
        continue
    }
    try {
        $count = $presentation.Slides.Count
        if ($item.Expected -and $item.Expected -ne $count) { throw "Unexpected slide count for $($item.Key): $count" }
        $width = 1320
        $height = [int]($width * $presentation.PageSetup.SlideHeight / $presentation.PageSetup.SlideWidth)
        for ($index = 1; $index -le $count; $index++) {
            $file = Join-Path $destination ('slide-{0:000}.png' -f $index)
            if (-not (Test-Path -LiteralPath $file)) {
                $presentation.Slides.Item($index).Export($file, 'PNG', $width, $height)
            }
        }
        Write-Output "$($item.Key) $count slides"
    } finally {
        $presentation.Close()
    }
}
