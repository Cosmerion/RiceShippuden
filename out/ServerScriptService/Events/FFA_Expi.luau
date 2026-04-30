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

local CheckForWin = function(Team,typ,t1,t2)
    if typ == "T1" then
        for i,t in Team:GetChildren() do
            local Player = Players:FindFirstChild(t.Name)
            if not Player then return end
            local Character = Player.Character

            local Won = true
            for i,b in t2:GetChildren() do
                if Players:FindFirstChild(b.Name) and not table.find(T2Died,b.Name) then
                Won = false
                end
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

            local Won = true

            for i,b in t1:GetChildren() do
                if Players:FindFirstChild(b.Name) and not table.find(T1Died,b.Name) then
                    Won = false
                end
            end

            if Won then
                WinExpo(Team)
            end
        end
    end
end

module.FFAExpi = function(T1,T2)
    workspace:WaitForChild('Expo').Value = true

    task.delay(10,function()
        task.spawn(function()
            for i,p in T1:GetChildren() do
                local player = Players:FindFirstChild(p.Name)
                print('Team1: ' ..p.Name)
                for i,b in T2:GetChildren() do
                    if player and b.Name ~= player.Name then
                        local tomark = workspace.Alive:WaitForChild(b.Name).HumanoidRootPart
                        player:RequestStreamAroundAsync(tomark.Position)
                        task.wait(2)
                        player:RequestStreamAroundAsync(tomark.Position)
                        print('MARKED HIM!')
                        game.ReplicatedStorage.placeTarget:FireClient(player,tomark,true)
                    end
                end
            end
        end)
        task.spawn(function()
            for i,p in T2:GetChildren() do
                local player = Players:FindFirstChild(p.Name)
                print('Team2: ' ..p.Name)
                for i,b in T1:GetChildren() do
                    if player and b.Name ~= player.Name then
                        local tomark = workspace.Alive:WaitForChild(b.Name).HumanoidRootPart
                        player:RequestStreamAroundAsync(tomark.Position)
                        task.wait(2)
                        player:RequestStreamAroundAsync(tomark.Position)
                        print('MARKED HIM!2')
                        game.ReplicatedStorage.placeTarget:FireClient(player,tomark,true)
                    end
                end
            end
        end)
    end)

    for i,t in T1:GetChildren() do
        local Player = Players:FindFirstChild(t.Name)
        if Player then
            local Character = Player.Character

            local TD = Character.Humanoid.Died:Connect(function()
                table.insert(T1Died,Player.Name)
                CheckForWin(T2,"T2",T1,T2)
                Player:Kick('Pathetic...')
            end)
        end
    end

    Players.PlayerRemoving:Connect(function(plr)
        if T1:FindFirstChild(plr.Name) then
            table.insert(T1Died,plr.Name)
            CheckForWin(T2,"T2",T1,T2)
        end


        if T2:FindFirstChild(plr.Name) then
            table.insert(T2Died,plr.Name)
            CheckForWin(T1,"T1",T1,T2)
        end
    end)


    for i,t in T2:GetChildren() do
        local Player = Players:FindFirstChild(t.Name)
        if Player then 
            local Character = Player.Character

            local TD = Character.Humanoid.Died:Connect(function()
                table.insert(T2Died,Player.Name)
                Player:Kick('Pathetic...')
                CheckForWin(T1,"T1",T1,T2)
            end)
        end
    end
end

return module