

--// Services:
local RS = game:GetService('ReplicatedStorage')
local SS = game:GetService('ServerStorage')
local SSS = game:GetService('ServerScriptService')

local SpawnFolder = workspace["Automated Events"]

local Playercount = 0
local Finished = false

local Villages = {
    Leaf = 0,
    Mist = 0,
    Sand = 0,
	Cloud = 0,
	Whirlpool = 0,
    Stone = 0,
}


local ArtifactLootPool = SS.Models.Artifact:GetChildren()
local RareLootPool = SS.Models.RareTrinket:GetChildren()
local Artichance = 4000
local Rarechance = 2000

local Highestpoints = 0
local Highestpointsvillage = "None"
local Villagee = "None"




local Rewards = function(WinningVillage)

    local vil = tonumber(WinningVillage)
    WinningVillage = vil

    RS.Events.Notify:FireAllClients('KING OF THE HILL',"Title")
    RS.Events.Notify:FireAllClients('THE VILLAGE: ' .. Villagee .. ' HAS WON',"Description")

    for i,Player in pairs(PlayersEntered) do
        local Data = SS["PlayerData"]:FindFirstChild(Player.Name)
        if Data then
            local Village = Data:FindFirstChild('Village')
            if Village.Value == WinningVillage then
                --// Hand out rewards below

                if math.random(1,Artichance) == 1 then
                    local Item = ArtifactLootPool[math.random(1,#ArtifactLootPool)]

                    local SkillTree = SS:WaitForChild(".skilltree"):WaitForChild(Player.Name,60)
                    local N = Instance.new('Folder')
                    N.Name = Item.Name
                    N.Parent = SkillTree

                    local Actualitem = SS.Models.Artifact:FindFirstChild(Item.Name):Clone()
                    Actualitem.Parent = Player.Backpack
                end

                if math.random(1,Rarechance) == 1 then
                    local Item = ArtifactLootPool[math.random(1,#RareLootPool)]

                    local SkillTree = SS:WaitForChild(".skilltree"):WaitForChild(Player.Name,60)
                    local N = Instance.new('Folder')
                    N.Name = Item.Name
                    N.Parent = SkillTree

                    local Actualitem = SS.Models.Artifact:FindFirstChild(Item.Name):Clone()
                    Actualitem.Parent = Player.Backpack
                end
            end
        end

    end

end

local Begin = function()
    local Indi = Instance.new('Folder',SpawnFolder.KOTH)
    Indi.Name = "Active"
    for i,player in pairs(PlayersEntered) do
        local Character = player.Character
        Character.Humanoid.Health = Character.Humanoid.MaxHealth
        Character.Effects.Chakra.Value = 9999999999999
        local Data = SS["PlayerData"]:FindFirstChild(player.Name)
        local Village = Data:FindFirstChild('Village')
        local Spawns = SpawnFolder.KOTH:FindFirstChild(Village.Value):GetChildren()

        local Spawny = Spawns[math.random(1,#Spawns)]
        Character.HumanoidRootPart.CFrame = Spawny.CFrame


        RS.Events.Notify:FireAllClients(player,'KING OF THE HILL',"Title")
        RS.Events.Notify:FireClient(player,'You and your team must capture the point',"Description")
    end

    local op = OverlapParams.new()
    op.FilterType = Enum.RaycastFilterType.Include 
    op.FilterDescendantsInstances = {workspace.Alive}

    local Tagged = {}
    --print(workspace["Automated Events"].KOTH.Points.Point['6'].Value)
    repeat task.wait(.1)
        if not Finished then
            Tagged = {}
            local findEnemy = workspace:GetPartBoundsInBox(SpawnFolder.KOTH.Tocapture.CFrame , SpawnFolder.KOTH.Tocapture.Size, op)

            for i,hit in findEnemy do
                local Enemy = hit.Parent

                if Enemy:FindFirstChildOfClass('Humanoid') then

                    if not table.find(Tagged,Enemy) and SS["PlayerData"]:FindFirstChild(Enemy.Name) then
                        local Data = SS["PlayerData"]:FindFirstChild(Enemy.Name)
                        local Village = Data.Village.Value
                        if SpawnFolder:FindFirstChild('KOTH').Points.Point:FindFirstChild(Village) then
                            SpawnFolder:FindFirstChild('KOTH').Points.Point:FindFirstChild(Village).Value += 0.1
                        end
                        table.insert(Tagged,Enemy)

                    end
                end
            end


            for i,points in SpawnFolder.KOTH.Points.Point:GetChildren() do
                if points.Value > Highestpoints or Highestpoints == 0 then

                    Highestpoints = points.Value
                    Highestpointsvillage = tonumber(points.Name)

                end
            end

            if Highestpointsvillage == 1 then
                Villagee = "Leaf"
            elseif Highestpointsvillage == 2 then
                Villagee = "Cloud"
            elseif Highestpointsvillage == 3 then
                Villagee = "Mist"
            elseif Highestpointsvillage == 5 then
                Villagee = "Sand"
            elseif Highestpointsvillage == 6 then
                Villagee = "Stone"
            elseif Highestpointsvillage == 7 then
                Villagee = "Whirlpool"
            elseif Highestpointsvillage == 8 then
                Villagee = "Sound"
            elseif Highestpointsvillage == 9 then
                Villagee = "Moon"
            end


            SpawnFolder.KOTH.Title.BillboardGui.TextLabel.Text = "CAPTURED BY: " .. Villagee

            if Highestpoints >= 10000 then
                Finished = true
                Rewards(Highestpointsvillage)
                if Indi then Indi:Destroy() end
            end
        end

    until Finished

end


local Finalize = function()

    --[[for i,player in pairs(PlayersEntered) do
        Playercount = Playercount + 1
    end]]
    warn('FINALIZED')
    warn(Playercount)
    if Playercount >= 1 then
        Begin()
    end
end



local Setup = function(Players)

    for i,player in pairs(Players) do
        local Data = SS["PlayerData"]:FindFirstChild(player.Name)
        if Data and player then
            local Village = Data:FindFirstChild('Village')

            if Village then
                if SpawnFolder.KOTH:FindFirstChild(Village.Value) then
                    table.insert(PlayersEntered,player)
                    Playercount += 1
                end
            end
        end
    end

    Finalize()

end







script.Parent["Automated Events"].Event:Connect(function(Type,Players)

    PlayersEntered = {}
    Finished = false 

    for i,points in SpawnFolder.KOTH.Points.Point:GetChildren() do
        points.Value = 0
    end


    if Type == script.Name then
        if SpawnFolder.KOTH:FindFirstChild('Active') then SpawnFolder.KOTH:FindFirstChild('Active'):Destroy() end
        Setup(Players)
    end
end)