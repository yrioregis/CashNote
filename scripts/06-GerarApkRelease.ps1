
[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'

# ============================================================
# CashNote - Geracao de APK Release
# Compatibilidade: Windows PowerShell 5.1
# Somente APK Release - arquiteturas ARM
# ============================================================

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$AndroidPath = Join-Path $ProjectRoot 'android'
$GradlePath = Join-Path $AndroidPath 'gradlew.bat'
$GlobalGradleProperties = Join-Path $env:USERPROFILE '.gradle\gradle.properties'
$JdkPath = 'C:\Program Files\Android\Android Studio\jbr'
$SdkPath = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$ApkPath = Join-Path $AndroidPath 'app\build\outputs\apk\release\app-release.apk'

function Write-Step {
    param([string]$Message)
    Write-Host "`n=== $Message ===" -ForegroundColor Cyan
}

function Stop-Build {
    param([string]$Message)
    throw $Message
}

function Get-GradleProperty {
    param(
        [string]$Content,
        [string]$Name
    )

    $Pattern = "(?m)^\s*$([regex]::Escape($Name))\s*=\s*(.*?)\s*$"
    $Match = [regex]::Match($Content, $Pattern)

    if (-not $Match.Success -or [string]::IsNullOrWhiteSpace($Match.Groups[1].Value)) {
        Stop-Build "Propriedade ausente ou vazia: $Name"
    }

    return $Match.Groups[1].Value.Trim()
}

try {
    Write-Step 'Validando ambiente'

    if (-not (Test-Path (Join-Path $ProjectRoot 'package.json'))) {
        Stop-Build 'package.json nao encontrado.'
    }

    if (-not (Test-Path (Join-Path $ProjectRoot 'node_modules'))) {
        Stop-Build 'node_modules nao encontrado. Execute npm install primeiro.'
    }

    if (-not (Test-Path $JdkPath)) {
        Stop-Build "JDK 21 nao encontrado: $JdkPath"
    }

    if (-not (Test-Path $SdkPath)) {
        Stop-Build "Android SDK nao encontrado: $SdkPath"
    }

    if (-not (Test-Path $GlobalGradleProperties)) {
        Stop-Build 'Arquivo global gradle.properties nao encontrado.'
    }

    if (-not (Test-Path $AndroidPath) -or -not (Test-Path $GradlePath)) {
        Stop-Build 'Estrutura Android ausente. Execute npx expo prebuild --platform android --no-install e configure a assinatura Release antes de continuar.'
    }

    $env:JAVA_HOME = $JdkPath
    $env:ANDROID_HOME = $SdkPath
    $env:ANDROID_SDK_ROOT = $SdkPath
    $env:Path = "$JdkPath\bin;$SdkPath\platform-tools;$env:Path"

    $JavaExe = Join-Path $JdkPath 'bin\java.exe'

    $JavaOutput = & $env:ComSpec /d /c "`"$JavaExe`" -version 2>&1"

    if ($LASTEXITCODE -ne 0) {
        Stop-Build 'Nao foi possivel consultar a versao do Java.'
    }

    $JavaVersion = ($JavaOutput | Select-Object -First 1).ToString()

    if ($JavaVersion -notmatch '"21\.') {
        Stop-Build "A versao Java encontrada nao e JDK 21: $JavaVersion"
    }

    Write-Host "Java: $JavaVersion"

    Write-Step 'Validando credenciais do Gradle'

    $PropertiesContent = Get-Content $GlobalGradleProperties -Raw

    $ConfiguredKeystore = Get-GradleProperty $PropertiesContent 'CASHNOTE_UPLOAD_STORE_FILE'
    $ConfiguredAlias = Get-GradleProperty $PropertiesContent 'CASHNOTE_UPLOAD_KEY_ALIAS'

    # Validar existencia das senhas sem exibir seus valores.
    $null = Get-GradleProperty $PropertiesContent 'CASHNOTE_UPLOAD_STORE_PASSWORD'
    $null = Get-GradleProperty $PropertiesContent 'CASHNOTE_UPLOAD_KEY_PASSWORD'

    $ConfiguredKeystore = $ConfiguredKeystore -replace '/', '\'

    if (-not [System.IO.Path]::IsPathRooted($ConfiguredKeystore)) {
        Stop-Build 'O caminho do keystore deve ser absoluto no gradle.properties.'
    }

    if (-not (Test-Path $ConfiguredKeystore -PathType Leaf)) {
        Stop-Build 'O arquivo de keystore configurado no Gradle nao existe.'
    }

    Write-Host "Keystore: $ConfiguredKeystore"
    Write-Host "Alias: $ConfiguredAlias"
    Write-Host 'Credenciais encontradas. Senhas protegidas.'

    Write-Step 'Validando arquivos Android'

    $GradlePropertiesPath = Join-Path $AndroidPath 'gradle.properties'
    $BuildGradlePath = Join-Path $AndroidPath 'app\build.gradle'

    if (-not (Test-Path $GradlePropertiesPath)) {
        Stop-Build 'android\gradle.properties nao encontrado.'
    }

    if (-not (Test-Path $BuildGradlePath)) {
        Stop-Build 'android\app\build.gradle nao encontrado.'
    }

    Write-Step 'Aplicando otimizacoes'

    $GradleContent = Get-Content $GradlePropertiesPath -Raw

    $Settings = [ordered]@{
        'android.enableMinifyInReleaseBuilds' = 'true'
        'android.enableShrinkResourcesInReleaseBuilds' = 'true'
        'reactNativeArchitectures' = 'armeabi-v7a,arm64-v8a'
    }

    foreach ($Setting in $Settings.Keys) {
        $Line = "$Setting=$($Settings[$Setting])"
        $Pattern = "(?m)^\s*$([regex]::Escape($Setting))\s*=.*$"

        if ([regex]::IsMatch($GradleContent, $Pattern)) {
            $GradleContent = [regex]::Replace(
                $GradleContent,
                $Pattern,
                [System.Text.RegularExpressions.MatchEvaluator]{
                    param($Match)
                    $Line
                }
            )
        }
        else {
            $GradleContent = $GradleContent.TrimEnd() + "`r`n$Line`r`n"
        }
    }

    # Gravar UTF-8 sem BOM para preservar a leitura do Gradle.
    $Utf8WithoutBom = New-Object System.Text.UTF8Encoding($false)

    [System.IO.File]::WriteAllText(
        $GradlePropertiesPath,
        $GradleContent,
        $Utf8WithoutBom
    )

    Write-Host 'Arquiteturas ARM, R8 e reducao de recursos configurados.'

    Write-Step 'Validando assinatura Release'

    $BuildGradle = Get-Content $BuildGradlePath -Raw

    $RequiredGradlePatterns = @(
        'storeFile\s+file\(CASHNOTE_UPLOAD_STORE_FILE\)',
        'storePassword\s+CASHNOTE_UPLOAD_STORE_PASSWORD',
        'keyAlias\s+CASHNOTE_UPLOAD_KEY_ALIAS',
        'keyPassword\s+CASHNOTE_UPLOAD_KEY_PASSWORD',
        'signingConfig\s+signingConfigs\.release'
    )

    foreach ($Pattern in $RequiredGradlePatterns) {
        if ($BuildGradle -notmatch $Pattern) {
            Stop-Build "Configuracao de assinatura ausente no build.gradle: $Pattern"
        }
    }

    if ($BuildGradle -notmatch 'minifyEnabled\s+enableMinifyInReleaseBuilds') {
        Stop-Build 'R8 nao esta habilitado no build.gradle.'
    }

    if ($BuildGradle -notmatch 'shrinkResources\s+enableShrinkResources\.toBoolean\(\)') {
        Stop-Build 'Reducao de recursos nao esta configurada no build.gradle.'
    }

    Write-Host 'Assinatura Release, R8 e reducao de recursos validados.'

    Write-Step 'Preparando compilacao'

    # Remover APK anterior para impedir validacao de arquivo antigo.
    if (Test-Path $ApkPath) {
        Remove-Item $ApkPath -Force
        Write-Host 'APK anterior removido.'
    }

    Write-Step 'Compilando APK de producao'

    Push-Location $AndroidPath

    try {
        & .\gradlew.bat --no-daemon :app:assembleRelease

        if ($LASTEXITCODE -ne 0) {
            Stop-Build 'A compilacao Release falhou.'
        }
    }
    finally {
        Pop-Location
    }

    Write-Step 'Validando APK'

    if (-not (Test-Path $ApkPath -PathType Leaf)) {
        Stop-Build 'APK Release nao encontrado no caminho esperado.'
    }

    $BuildToolsPath = Join-Path $SdkPath 'build-tools'

    if (-not (Test-Path $BuildToolsPath)) {
        Stop-Build 'Pasta build-tools nao encontrada no Android SDK.'
    }

    $ApkSigner = Get-ChildItem $BuildToolsPath -Directory |
        Sort-Object Name -Descending |
        ForEach-Object {
            $Candidate = Join-Path $_.FullName 'apksigner.bat'

            if (Test-Path $Candidate) {
                $Candidate
            }
        } |
        Select-Object -First 1

    if (-not $ApkSigner) {
        Stop-Build 'apksigner nao encontrado no Android SDK.'
    }

    & $ApkSigner verify --verbose --print-certs $ApkPath

    if ($LASTEXITCODE -ne 0) {
        Stop-Build 'A verificacao criptografica da assinatura do APK falhou.'
    }

    $Apk = Get-Item $ApkPath
    $SizeMB = [math]::Round($Apk.Length / 1MB, 2)

    Write-Step 'Compilacao concluida'

    Write-Host "Projeto: $ProjectRoot"
    Write-Host "APK: $($Apk.FullName)"
    Write-Host "Tamanho: $SizeMB MB"
    Write-Host 'Assinatura: verificada pelo apksigner'

    Write-Host "`nAPK Release gerado com sucesso." -ForegroundColor Green
}
catch {
    Write-Host "`nERRO: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}