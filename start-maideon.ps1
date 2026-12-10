# Maideon auto-start launcher.
# Kjøres av Oppgaveplanleggeren ved pålogging + hvert 10. minutt.
# Starter serveren frittstående KUN hvis den ikke alt kjører (port 4310 ledig).
# Logger til data/server.out.log og data/server.err.log.
$ErrorActionPreference = 'SilentlyContinue'
$root = 'C:\Users\trymr\Desktop\AgentRunner'
Set-Location $root

# Kjører serveren alt? (rask TCP-sjekk mot porten)
$busy = $false
try {
	$c = New-Object Net.Sockets.TcpClient
	$c.Connect('127.0.0.1', 4310)
	$busy = $c.Connected
	$c.Close()
} catch { $busy = $false }
if ($busy) { exit 0 }

Start-Process -FilePath 'node' -ArgumentList 'server.mjs' -WorkingDirectory $root `
	-RedirectStandardOutput (Join-Path $root 'data\server.out.log') `
	-RedirectStandardError (Join-Path $root 'data\server.err.log') `
	-WindowStyle Hidden
