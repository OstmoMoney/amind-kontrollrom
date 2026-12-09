' Stille wrapper: kjører start-amind.ps1 helt skjult (ingen vindu-blink hvert 10. min).
CreateObject("Wscript.Shell").Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -File ""C:\Users\trymr\Desktop\AgentRunner\start-amind.ps1""", 0, False
