local WebhookService = require(game:GetService('ServerScriptService').WebhookService)
local Hook = "https://discord.com/api/webhooks/1239107297511477269/X-dsvTwuJIxVEUXjfa98yeRgrrmepT4W327xThFAxQCEbEjmsp3N2jx_BOmNw4C9HijO"
local SpawnTime = 600
local Spawnfolders = workspace.Random_Scrollspawns
local TS = game:GetService('TweenService')
local Players = 0
local RequiredPlayers = 1

local S1 = game:GetService('ServerStorage').JutsuTools["Common Scrolll"]
local S2 = game:GetService('ServerStorage').JutsuTools["Uncommon Scrolll"]
local S3 = game:GetService('ServerStorage').JutsuTools["Rare Scrolll"]


local Spawns = {}

for i,v in pairs(workspace.Random_Scrollspawns:GetChildren()) do
    table.insert(Spawns,v)
end

local function Startevent()
    local SpawnPoint = Spawns[math.random(1,#Spawns)]
    local Scrollington
    task.spawn(function()
        for i,player in pairs(game:GetService('Players'):GetPlayers()) do
            player:RequestStreamAroundAsync(SpawnPoint.Position)
        end
    end)

    if math.random(1,3) == 1 then
        Scrollington = S1:Clone()
    elseif math.random(1,25) == 1 then
        Scrollington = S2:Clone()
    elseif math.random(1,50) == 1 then
        Scrollington = S3:Clone()
    end
    workspace.Debris:Fire(Scrollington,400)

    game:GetService('ReplicatedStorage').Events.Notify:FireAllClients(Scrollington.Name .. " HAS SPAWNED","Title")

    Scrollington.Parent = SpawnPoint
    Scrollington.Handle.CFrame = SpawnPoint.CFrame * CFrame.new(0,1,0)
end

repeat task.wait(SpawnTime)
    --if Spawnfolder:FindFirstChild('EventScroll') then repeat task.wait(.1) until not Spawnfolder:FindFirstChild('EventScroll') end

    for i,v in pairs(game:GetService('Players'):GetPlayers()) do
        Players += 1
    end




    if Players >= RequiredPlayers then
        Startevent()
        --WebhookService:createEmbed(Hook, 'A Massive Scroll event has started in a server with ' .. Players .. ' Players')
    end
    task.wait(.1)
    Players = 0
until nil