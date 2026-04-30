local function returnFiltered(player,text)
	if string.len(text) > 10 then
		return "no"
	end
	local filtered = game:GetService("TextService"):FilterStringAsync(text, player.UserId)
	--print(filtered:GetNonChatStringForBroadcastAsync())
	return filtered:GetNonChatStringForBroadcastAsync()
end

game.ReplicatedStorage.ReturnFiltered.OnServerInvoke = function(player,text)
	local filtered = returnFiltered(player,text)
	--print(filtered)
	return filtered
end

local function onPlayerAdded(player)
	local function beforeLoadingCharacter(player)
		local data = game.ServerStorage.PlayerData:WaitForChild(player.Name,30)
		local name = data:WaitForChild("Name")
		local gender = data:WaitForChild("Gender")
		
		if (name.Value == "Not Chosen" or name.Value == "" or gender.Value == "Not Chosen") and not game:GetService("RunService"):IsStudio() then
			--print("okk")
			local guiClone = script.NamePicker:Clone()
			guiClone:WaitForChild("ChangeName").OnServerEvent:Connect(function(player,nameChosen,genderChosen)
				local filteredName = returnFiltered(player,nameChosen)
				if name.Value == "Not Chosen" and filteredName == nameChosen and (genderChosen == "Male" or genderChosen == "Female") then
					guiClone:Destroy()
					name.Value = filteredName
					gender.Value = genderChosen
					
					player:LoadCharacter()
				end
			end)
			guiClone.Parent = player.PlayerGui
		else
			if player.Parent ~= game.Players then
				local p = game.Players:WaitForChild(player.Name, 10)
				if not p then warn(player.Name .. " not loaded in world") return false end
			end
			player:LoadCharacter()
		end
	end
	local function onCharacterAdded(character)
		local humanoid = character:WaitForChild("Humanoid")
		humanoid.Died:Connect(function()
			wait(3)
			character:Destroy()
			beforeLoadingCharacter(player)
		end)
	end
	player.CharacterAdded:Connect(onCharacterAdded)
	beforeLoadingCharacter(player)
end

game.Players.PlayerAdded:Connect(onPlayerAdded)