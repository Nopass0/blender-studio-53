param([string]$Blender)
$ErrorActionPreference='Stop'
if(Get-Process blender -ErrorAction SilentlyContinue){throw 'Save your scenes and close Blender first.'}
if(!$Blender){
 $steam=(Get-ItemProperty HKCU:\Software\Valve\Steam -ErrorAction SilentlyContinue).SteamPath
 $roots=@($steam)
 if($steam){foreach($line in Get-Content "$steam/steamapps/libraryfolders.vdf"){if($line -match '"path"\s+"([^"]+)"'){$roots+=$Matches[1].Replace('\\','\')}}}
 $paths=@($roots|ForEach-Object {"$_\steamapps\common\Blender\blender.exe"})
 $paths+="$env:ProgramFiles\Blender Foundation\Blender 5.3\blender.exe"
 $Blender=$paths|Where-Object {Test-Path -LiteralPath $_}|Select-Object -First 1
}
if(!$Blender){throw 'Install Blender 5.3 or pass the path to blender.exe'}
& $Blender -b --python-exit-code 1 --python "$PSScriptRoot\setup.py"
if($LASTEXITCODE -ne 0){throw "Blender returned $LASTEXITCODE"}
Write-Host 'Studio installed. Open Blender.'
