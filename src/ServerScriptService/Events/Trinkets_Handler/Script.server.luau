script.Parent.MouseClick:Connect(function(Player)
    local Character = Player.Character
    local HumRP = Character.HumanoidRootPart
    local Hum = Character.Humanoid

    local distance = (HumRP.Position - script.Parent.Parent.Position).Magnitude

    if distance < 10 then
        if game:GetService('ServerStorage').TrinketsHolder:FindFirstChild(script.Parent.Parent.Name) then
            local SkillTree = game.ServerStorage:WaitForChild(".skilltree"):WaitForChild(Player.Name)
            local N = Instance.new('Folder')
            N.Name = script.Name
            N.Parent = SkillTree

            -- game:GetService('ServerScriptService').Events.Webhook:Fire('Loot',Player.Name .. " " .. "(" .. game:GetService('ServerStorage').PlayerData:FindFirstChild(Player.Name):FindFirstChild('Name').Value .. " " .. game:GetService('ServerStorage').PlayerData:FindFirstChild(Player.Name)['LastName'].Value .. " Has looted a " .. script.Parent.Parent.Name .. ")" .. " Distance From Object: " .. tostring(distance))
            script.Parent.Parent:Destroy()
        end
    end
end)