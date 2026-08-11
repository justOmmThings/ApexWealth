$wshell = New-Object -ComObject WScript.Shell
$shortcut = $wshell.CreateShortcut("C:\Users\supsa\Desktop\Apex Wealth App.lnk")
$shortcut.TargetPath = "msedge.exe"
$shortcut.Arguments = "--app=http://localhost:3000/"
$shortcut.Description = "Apex Wealth Native Desktop Application"
$shortcut.Save()
