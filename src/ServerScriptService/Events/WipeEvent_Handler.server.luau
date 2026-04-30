local Players = game:GetService('Players')
local RS = game:GetService('ReplicatedStorage')
local TeleportService = game:GetService("TeleportService")


repeat 
    task.wait(1800)
    if math.random(1,3) == 1 then
       game:GetService('ServerScriptService').WipeEvent.Value = true
       task.wait(900)
        game:GetService('ServerScriptService').WipeEvent.Value = false
    end
until nil