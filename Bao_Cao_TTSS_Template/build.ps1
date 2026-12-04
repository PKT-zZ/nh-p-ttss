# Biên dịch toàn bộ báo cáo, gồm bìa. Không cài gói hoặc đổi cấu hình hệ thống.
[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    if (-not (Get-Command xelatex -ErrorAction SilentlyContinue)) {
        throw 'Không tìm thấy xelatex trong PATH. Cần MiKTeX hoặc TeX Live có XeLaTeX.'
    }
    New-Item -ItemType Directory -Force -Path 'build' | Out-Null
    $engineArgs = @('-no-shell-escape', '-interaction=nonstopmode',
        '-halt-on-error', '-file-line-error', '-recorder', '-output-directory=build')
    # MiKTeX: tắt tự tải gói. TeX Live không có tùy chọn này.
    $engineVersion = (& xelatex --version 2>&1 | Out-String)
    if ($LASTEXITCODE -ne 0) { throw 'Không khởi động được XeLaTeX.' }
    if ($engineVersion -match 'MiKTeX') { $engineArgs = @('--disable-installer') + $engineArgs }

    function Invoke-XeLaTeX([int]$Pass) {
        & xelatex @engineArgs 'main.tex' *> "build/xelatex-pass-$Pass.txt"
        if ($LASTEXITCODE -ne 0) {
            Get-Content -LiteralPath "build/xelatex-pass-$Pass.txt" -Tail 45
            throw "XeLaTeX dừng ở lượt $Pass. Xem build/main.log."
        }
    }

    Invoke-XeLaTeX 1
    $aux = Get-Content -LiteralPath 'build/main.aux' -Raw
    if ($aux -match '\\bibdata\{') {
        if (-not (Get-Command bibtex -ErrorAction SilentlyContinue)) {
            throw 'Đã bật tài liệu tham khảo nhưng chưa tìm thấy bibtex trong PATH.'
        }
        & bibtex 'build/main' *> 'build/bibtex-output.txt'
        if ($LASTEXITCODE -ne 0) {
            Get-Content -LiteralPath 'build/bibtex-output.txt' -Tail 35
            throw 'BibTeX thất bại. Kiểm tra references.bib và build/main.blg.'
        }
    }
    Invoke-XeLaTeX 2
    Invoke-XeLaTeX 3
    $log = Get-Content -LiteralPath 'build/main.log' -Raw
    if ($log -match 'Rerun to get|Please rerun LaTeX|Label\(s\) may have changed') {
        Invoke-XeLaTeX 4
        $log = Get-Content -LiteralPath 'build/main.log' -Raw
    }
    if ($log -match 'undefined references|Citation .+ undefined|Reference .+ undefined|Rerun to get|Please rerun LaTeX|Label\(s\) may have changed') {
        throw 'Còn trích dẫn/tham chiếu chưa giải quyết. Xem build/main.log.'
    }
    if ($log -match 'Overfull \\[hv]box|Missing character:|multiply defined') {
        throw 'Cần sửa tràn lề, ký tự thiếu hoặc nhãn trùng trước khi xuất PDF. Xem build/main.log.'
    }
    Copy-Item -LiteralPath 'build/main.pdf' -Destination 'Bao_Cao_TTSS_Template.pdf' -Force
    Write-Output 'Đã tạo Bao_Cao_TTSS_Template.pdf. File trung gian nằm trong build/.'
}
finally {
    Pop-Location
}
