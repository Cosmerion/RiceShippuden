game.Players.PlayerAdded:Connect(function(player)
	local PlayerData = game.ServerStorage.PlayerData:WaitForChild(player.Name, 60)

	if PlayerData:WaitForChild("HandsignExperience").Value ~= 4000 then
		PlayerData:WaitForChild("HandsignExperience").Value = 4000
	end
	
	if PlayerData:WaitForChild("Rank").Value < 24 then
		PlayerData:WaitForChild("Rank").Value = 24
		PlayerData:WaitForChild("Title").Value = "Jounin"

		PlayerData:WaitForChild("LastRankUp").Value = os.time()
		PlayerData:WaitForChild("Experience").Value = 3000
		PlayerData:WaitForChild("HandsignExperience").Value = 4000
		
		local needed = 24 - PlayerData:WaitForChild("SpentSkillPoints").Value
		PlayerData:WaitForChild("SkillPoints").Value = PlayerData:WaitForChild("SkillPoints").Value + needed
		PlayerData:WaitForChild("SpentSkillPoints").Value = PlayerData:WaitForChild("Rank").Value
		
		if PlayerData:WaitForChild("Skills"):FindFirstChild("Clone") == nil then
			local newSkill = Instance.new("Folder")
			newSkill.Name = "Clone"
			newSkill.Parent = PlayerData:WaitForChild("Skills")	
		end
		
		if PlayerData:WaitForChild("Skills"):FindFirstChild("Transformation") == nil then
			local newSkill = Instance.new("Folder")
			newSkill.Name = "Transformation"
			newSkill.Parent = PlayerData:WaitForChild("Skills")	
		end
	end
	
	if PlayerData:WaitForChild("Element1Known").Value == false then
		PlayerData:WaitForChild("Element1Known").Value = true
	end
	
	if PlayerData:WaitForChild("Element2Known").Value == false then
		PlayerData:WaitForChild("Element2Known").Value = true
	end
end)