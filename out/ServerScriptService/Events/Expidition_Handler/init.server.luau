local Players = game:GetService('Players')
local RS = game:GetService('ReplicatedStorage')
local TeleportService = game:GetService("TeleportService")
local Setup = false
local CanStart = true
local Started = false
local ExpoSpawns = workspace.Expodition

local SetupExpi = function(P1,P2)
    Setup = true
    local Team1 = script.Team1
    local Team2 = script.Team2

    for i,t in P1 do
        local Check = Players:WaitForChild(t,30)
        if Check then
            task.spawn(function()
                for i = 1,3 do
                    Check:LoadCharacter()
                    task.wait(.5)
                end
            end)
            Instance.new('Folder',script.Team1).Name = t
        end
    end

    for i,t in P2 do
        local Check = Players:WaitForChild(t,30)
        if Check then
            task.spawn(function()
                for i = 1,3 do
                    Check:LoadCharacter()
                    task.wait(.5)
                end
            end)
            Instance.new('Folder',script.Team2).Name = t
        end
    end

    task.wait(8)

    if #Team1:GetChildren() < 1 then CanStart = false end
    if #Team2:GetDescendants() < 1 then CanStart = false end

    if not CanStart then
        for i,L1 in Players:GetPlayers() do
            TeleportService:Teleport(16533416855,L1)
        end
        Players.MaxPlayers = 0
        return
    end

    for i,t in P1 do
        local C = workspace.Alive:WaitForChild(t,15)
        task.spawn(function()
            if C then
                local HRP = C:WaitForChild('HumanoidRootPart',15)
                if HRP then
                    local DoneLoop = false
                    task.delay(4.5,function()
                        DoneLoop = true
                    end)
                    repeat game:GetService('RunService').Heartbeat:Wait()
                        task.spawn(function()
                            HRP.CFrame = ExpoSpawns:FindFirstChild("Team1").CFrame
                        end)
                    until DoneLoop
                end
            end
        end)
    end

    for i,t in P2 do
        local C = workspace.Alive:WaitForChild(t,15)
        task.spawn(function()
            if C then
                local HRP = C:WaitForChild('HumanoidRootPart',15)
                if HRP then
                    local DoneLoop = false
                    task.delay(4.5,function()
                        DoneLoop = true
                    end)
                    repeat game:GetService('RunService').Heartbeat:Wait()
                        task.spawn(function()
                            HRP.CFrame = ExpoSpawns:FindFirstChild("Team2").CFrame
                        end)
                    until DoneLoop
                end
            end
        end)
    end
    if math.random(1,2) == 1 then
        require(script.Parent.FFA_Expi).FFAExpi(Team1,Team2)
    else
        require(script.Parent.CTP_Expi).CTPExpi(Team1,Team2)
    end
    Started = true
end

game.Players.PlayerAdded:connect(function(plr)

    if Started then plr:Kick("Late...") end

    local TeleportData = plr:GetJoinData().TeleportData

    if TeleportData and TeleportData.TeleportInfo.Type == "Expedition" and not Setup then
        Setup = true
        warn('EXPIDITION')
        task.wait(5)
        SetupExpi(TeleportData.TeleportInfo.Participants1,TeleportData.TeleportInfo.Participants2)
    end
end)

Players.PlayerAdded:Connect(function(Plr)
    local Data = game:GetService('ServerStorage')["PlayerData"]:WaitForChild(Plr.Name,30)
end)