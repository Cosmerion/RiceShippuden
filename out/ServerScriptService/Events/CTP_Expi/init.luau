local module = {}

local Players = game:GetService('Players')
local RS = game:GetService('ReplicatedStorage')
local SS = game:GetService('ServerStorage')
local TeleportService = game:GetService("TeleportService")
local Setup = false
local CanStart = true
local Started = false
local ExpoSpawns = workspace.Expodition

local T1Died = {}
local T2Died = {}

local ArtifactLootPool = SS.Models.Artifact:GetChildren()
local RareLootPool = SS.Models.RareTrinket:GetChildren()
local Artichance = 20000
local Rarechance = 1000
local Won = false

local Rewards = function(WinningVillage)
    if Won then return end
    Won = true
    RS.Events.Notify:FireAllClients("Expedition","Title")
    RS.Events.Notify:FireAllClients(WinningVillage.Name .. ' HAS WON',"Description")

    for i,Player in WinningVillage:GetChildren() do
        task.spawn(function()
            local Data = SS["PlayerData"]:FindFirstChild(Player.Name)
            if Data then
                print('found their data')
                Data.FirstTimeLoading.Value = true -- Reset them back to their spawn


                if math.random(1,5) == 1 then
                    Data.Tokens.Value += 1
                    Data.Wipes.Value += 0.5
                end
                --// Hand out rewards below
                Data:FindFirstChild('Experience').Value += 20 * Data:FindFirstChild('Rank').Value
                if math.random(1,Artichance) == 1 then
                    local Item = ArtifactLootPool[math.random(1,#ArtifactLootPool)]

                    local SkillTree = Data.Skills
                    local N = Instance.new('Folder')
                    N.Name = Item.Name
                    N.Parent = SkillTree
                end

                if math.random(1,Rarechance) == 1 then
                    local Item = RareLootPool[math.random(1,#RareLootPool)]

                    local SkillTree = Data.Inventory
                    local N = Instance.new('Folder')
                    N.Name = Item.Name
                    N.Parent = SkillTree
                end
            end
        end)
    end

end

local WinExpo = function(Team)

    Rewards(Team)
    task.wait(15)

    for i,b in Players:GetPlayers() do
        print('TPING THEM OUT')
        task.spawn(function()
            b:LoadCharacter()
            task.wait(.1)
            b:LoadCharacter()
            task.wait(5)
            b:WaitForChild('InCombat').Value = false
            Instance.new('ForceField',workspace.Alive:WaitForChild(b.Name,10))
        end)
        TeleportService:Teleport(96873682022320,b)
    end

end

local CheckForWin = function(Team,typ)
    if typ == "T1" then
        for i,t in Team:GetChildren() do
            local Player = Players:FindFirstChild(t.Name)
            if not Player then return end
            local Character = Player.Character

            local Won = true

            for i,b in Team:GetChildren() do
                print(b.Name)
                if Players:FindFirstChild(b.Name) and not table.find(T1Died,b.Name) then
                    Won = false
                end
            end
            if workspace.Expodition.Flag_Thing.Team1.Value >= 10 then
                Won = true
            end
            if Won then
                WinExpo(Team)
            end
        end
    else
        for i,t in Team:GetChildren() do
            local Player = Players:FindFirstChild(t.Name)
            if not Player then return end
            local Character = Player.Character 

            local Won = false

            for i,b in Team:GetChildren() do
                print(b.Name)
                if Players:FindFirstChild(b.Name) and not table.find(T2Died,b.Name) then
                    Won = false
                end
            end

            if workspace.Expodition.Flag_Thing.Team2.Value >= 10 and Team.Name == "Team2" then
                Won = true
            end
            if workspace.Expodition.Flag_Thing.Team1.Value >= 10 and Team.Name == "Team1" then
                Won = true
            end
            if Won then
                WinExpo(Team)
            end
        end
    end
end

module.CTPExpi = function(T1,T2)
    workspace:WaitForChild('Expo').Value = true
    script.Flag_Thing.Parent = workspace.Expodition

    task.delay(10,function()
        task.spawn(function()
            for i,p in T1:GetChildren() do
                local player = Players:FindFirstChild(p.Name)
                print('Team1: ' ..p.Name)
                player:RequestStreamAroundAsync(workspace.Expodition.Flag_Thing.Main.Position)
                print('MARKED HIM!')
                task.wait(2)
                game.ReplicatedStorage.placeTarget:FireClient(player,workspace.Expodition.Flag_Thing.Main,true)
            end
        end)
        task.spawn(function()
            for i,p in T2:GetChildren() do
                local player = Players:FindFirstChild(p.Name)
                print('Team2: ' ..p.Name)
                player:RequestStreamAroundAsync(workspace.Expodition.Flag_Thing.Main.Position)
                print('MARKED HIM!')
                task.wait(2)
                game.ReplicatedStorage.placeTarget:FireClient(player,workspace.Expodition.Flag_Thing.Main,true)
            end
        end)
    end)

    repeat task.wait(1)
        task.spawn(function()
            CheckForWin(T1,"T1")
        end)

        CheckForWin(T2,"T2")
    until nil
end

return module