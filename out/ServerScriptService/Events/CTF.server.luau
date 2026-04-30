--// Services:
local RS = game:GetService('ReplicatedStorage')
local SS = game:GetService('ServerStorage')
local SSS = game:GetService('ServerScriptService')

local SpawnFolder = workspace["Automated Events"]
local PlayersEntered = {}
local Finished = false
local CancelCount = 0

local Villages = {
    Leaf = 0,
    Mist = 0,
    Sand = 0,
	Cloud = 0,
	Rain = 0,
	Stone = 0,
	Whirlpool = 0,
    Rogue = 0,
}


local ArtifactLootPool = SS.Models.Artifact:GetChildren()
local RareLootPool = SS.Models.RareTrinket:GetChildren()
local Artichance = 20000
local Rarechance = 1000


local Rewards = function(WinningVillage)

    RS.Events.Notify:FireAllClients('CAPTURE THE FLAG',"Title")
    RS.Events.Notify:FireAllClients('THE VILLAGE: ' .. WinningVillage .. ' HAS WON',"Description")

    for i,Player in PlayersEntered do
        task.spawn(function()
            local Data = SS["PlayerData"]:FindFirstChild(Player.Name)
            if Data then
                local Village = Data:FindFirstChild('Village')
                Data.FirstTimeLoading.Value = true -- Reset them back to their spawn
                Player:LoadCharacter()

                if Village.Value == WinningVillage then

                    --// Hand out rewards below
                    Data:FindFirstChild('Experience').Value += 20 * Data:FindFirstChild('Rank').Value * CancelCount / 2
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
            end
        end)
    end

end

local Begin = function()

    local Indi = Instance.new('Folder',SpawnFolder.CTF)
    Indi.Name = "Active"

    for i,player in pairs(PlayersEntered) do
        task.spawn(function()
            local Character = player.Character
            Character.Humanoid.Health = Character.Humanoid.MaxHealth

            Character.Effects.Chakra.Value = 9999999999999
            local Data = SS["PlayerData"]:FindFirstChild(player.Name)
            local Village = Data:FindFirstChild('Village')
            local Spawns = SpawnFolder.CTF:FindFirstChild(Village.Value):GetChildren()

            local Spawny = Spawns[math.random(1,#Spawns)]
            task.spawn(function()
                player:RequestStreamAroundAsync(Spawny.Position)
                task.wait(0.5)
                Character.HumanoidRootPart.CFrame = Spawny.CFrame
            end)


            RS.Events.Notify:FireAllClients(player,'CAPTURE THE FLAG',"Title")
            RS.Events.Notify:FireClient(player,'You and your team must capture the flag and bring it back to your village point 3 times in total',"Description")
        end)
    end


    repeat task.wait(.5)
        local Flag
        if not SpawnFolder.CTF.Flag_Spawn:FindFirstChild('Flag') or SpawnFolder.CTF.Flag_Spawn:FindFirstChild('Flag') and (SpawnFolder.CTF.Flag_Spawn:FindFirstChild('Flag').Banner.Union.Position - SpawnFolder.CTF.Flag_Spawn.Position).Magnitude > 1500 then
            if SpawnFolder.CTF.Flag_Spawn:FindFirstChild('Flag') then SpawnFolder.CTF.Flag_Spawn:FindFirstChild('Flag'):Destroy() end
            task.wait(25)
            Flag = RS.Storage.Flag:Clone()
            workspace.Debris:Fire(Flag,300)
            Flag.Parent = SpawnFolder.CTF.Flag_Spawn
            Flag:PivotTo(SpawnFolder.CTF.Flag_Spawn.CFrame)
        end

        for i,points in SpawnFolder.CTF.Points:GetChildren() do
            SpawnFolder.CTF:FindFirstChild(points.Name):FindFirstChild('Drop Off'):FindFirstChild('Points').TextLabel.Text = points.Value .. "/3"
            CancelCount = 0
            for i,Player in PlayersEntered do
                if Player and game:GetService('Players'):FindFirstChild(Player.Name) and workspace.Alive:FindFirstChild(Player.Name) and workspace.Alive:FindFirstChild(Player.Name):FindFirstChild(script.Name) then
                    CancelCount += 1
                end
            end
            if CancelCount <= 0 then Finished = true if Indi then Indi:Destroy() if Flag then Flag:Destroy() end end break end
            if points.Value >= 3 then
                for i,Player in PlayersEntered do
                    if Player and game:GetService('Players'):FindFirstChild(Player.Name) and workspace.Alive:FindFirstChild(Player.Name) and workspace.Alive:FindFirstChild(Player.Name):FindFirstChild(script.Name) then
                        workspace.Alive:FindFirstChild(Player.Name):FindFirstChild(script.Name):Destroy()
                    end
                end
                Finished = true
                Rewards(points.Name)
                if Indi then Indi:Destroy() end
                break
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
	print(Playercount)
    if Playercount >= 1 then
        Begin()
    end
end



local Setup = function(Players)
    for i,player in Players do
        task.spawn(function()
            local Data = SS["PlayerData"]:FindFirstChild(player.Name)
            if Data and player then
                local Village = Data:FindFirstChild('Village')

                if Village and player.Character then
                    if SpawnFolder.CTF:FindFirstChild(Village.Value) then
                        local returned = game:GetService('ReplicatedStorage').Remotes.AutomatedEvent:InvokeClient(player)
                        if not returned then return end
                        table.insert(PlayersEntered,player)
                        Playercount += 1
                    end
                end
            end
        end)
    end

    task.wait(11)
    if Playercount < 2 then return end

    local t = false
    local t2 = false

    for i,b in Players do
        local vil = game:GetService('ServerStorage').PlayerData:FindFirstChild(b.Name)

        if vil then
            vil = vil.Village
            if not t then t = vil.Value end
            if t and not t2 and vil.Value ~= t then t2 = vil.Value end
        end
    end

    if t and t2 and t ~= t2 then
        for i,b in Players do
            Instance.new('Folder',b.Character).Name = script.Name
        end
        for i,points in SpawnFolder.CTF.Points:GetChildren() do
            points.Value = 0
        end
        Finalize()
    end

end


script.Parent["Automated Events"].Event:Connect(function(Type,Players)

    PlayersEntered = {}

    Playercount = 0
    Finished = false


    if Type == script.Name then
        if SpawnFolder.CTF:FindFirstChild('Active') then SpawnFolder.CTF:FindFirstChild('Active'):Destroy() end
        Setup(Players)
    end
end)