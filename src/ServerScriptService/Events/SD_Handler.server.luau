local Players = game:GetService('Players')
local RS = game:GetService('ReplicatedStorage')
local TeleportService = game:GetService("TeleportService")

local Shutdown = false
local WaitTime = 14400
local ISPDSERVER = false

local Participants = {}

local function pdRetry(placeID, TeleportCodeTings, ParticipantsTings, eh, TeleportDataTings, retryTime)
    repeat
        task.spawn(function()
            for i, v in Players:GetPlayers() do

                task.spawn(function()
                    v:WaitForChild('InCombat').Value = false
                    v:LoadCharacter()
                    task.wait(.1)
                    v:LoadCharacter()
                    task.wait(5)
                    v:WaitForChild('InCombat').Value = false
                    Instance.new('ForceField',workspace.Alive:WaitForChild(v.Name,10))
                end)

                TeleportService:Teleport(96873682022320, v)
                task.delay(1,function()
                    v:Kick('AUTOMATED SHUTDOWN')
                end)
            end
        end)
        task.wait(1)
        Shutdown = true
    until nil
end

local ToggleSD = function()


    task.wait(10)


    print("Pre teleportservice")
    pdRetry()
    return
end
Players.PlayerAdded:Connect(function()
    if Shutdown then
        task.spawn(function()
            for i, v in Players:GetPlayers() do

                task.spawn(function()
                    v:WaitForChild('InCombat').Value = false
                    v:LoadCharacter()
                    task.wait(.1)
                    v:LoadCharacter()
                    task.wait(5)
                    v:WaitForChild('InCombat').Value = false
                    Instance.new('ForceField',workspace.Alive:WaitForChild(v.Name,10))
                end)

                v:Kick('AUTOMATED SHUTDOWN')
            end
        end)
    end
end)

task.wait(WaitTime)

ToggleSD()