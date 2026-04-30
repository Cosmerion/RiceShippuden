function checktools(player)
	local data = game.ServerStorage["PlayerData"]:FindFirstChild(player.Name)
	if not data then print'returncheck1' return end
	--local data = data:FindFirstChild(".skilltree")
	local data = game.ServerStorage:FindFirstChild(".skilltree")
	if not data then print'returncheck2' return end
	local data = data:FindFirstChild(player.Name)
	if not data then print'returncheck2' return end
	local char = player.Character
	if not char then print'returncheck3' return end
	local skilltree = game.ServerStorage.JutsuTools
	for i,v in pairs(data:GetChildren()) do
		local j = skilltree:FindFirstChild(v.Name)
		if j then
			if player.Backpack:FindFirstChild(j.Name) then print'returncheck4' else
				j = j:Clone()
				j.Parent = player.Backpack
			end
		end
	end
end

game.ReplicatedStorage.UnlockJutsu.OnServerEvent:Connect(function(Player, JutsuName)
	if JutsuName == "Locked" then print'This jutsu is locked, sorry!' return end
	print'Part1'
	if not game.ServerStorage["PlayerData"]:FindFirstChild(Player.Name) then return end
	local statpoints = game.ServerStorage["PlayerData"]:FindFirstChild(Player.Name)
	if not statpoints then return end
	local spentpoints = statpoints.SpentSkillPoints
	local statpoints = game.ServerStorage["PlayerData"]:FindFirstChild(Player.Name):FindFirstChild("SkillPoints")
	local SkillList = game.ServerStorage[".skilltree"]:FindFirstChild(Player.Name)
	if not SkillList then return end
	local SkillTree = workspace.SkillTree
	if SkillList:FindFirstChild(JutsuName) then else
		local Jutsu = nil
		if SkillTree:FindFirstChild(JutsuName) then
			Jutsu = SkillTree:FindFirstChild(JutsuName)
		elseif game.ReplicatedStorage.keks[statpoints.Parent.kek.Value]:FindFirstChild(JutsuName) then
			Jutsu = game.ReplicatedStorage.keks[statpoints.Parent.kek.Value]:FindFirstChild(JutsuName)
		end
		if Jutsu.Requirements.Kekkei.Value == 0 or Jutsu.Requirements.Kekkei.Value == statpoints.Parent.kek.Value then else return end
		--	if Jutsu.Requirements.Rank.Value <= statpoints.Parent.Rank.Value then else return end
		local CanLearn = true
		for i,v in pairs(Jutsu.Requirements.Jutsu:GetChildren()) do
			if SkillList:FindFirstChild(v.Name) then else
				print'Cancelled1'
				CanLearn = false
			end
		end
		print'Part2'
		-- if Jutsu.Requirements.Kekkei etc ~= stats.kek or whatever then canlearn = false
		if statpoints.Value + spentpoints.Value - Jutsu.Cost.Value < 0 then
			CanLearn = false
			print'Cancelled2'
		end

		if Jutsu.Name == "Eight Gates" then
			if SkillList:FindFirstChild("Clone Jutsu") or SkillList:FindFirstChild("Medical Ninjutsu")
				or SkillList:FindFirstChild("Wind Slash") or SkillList:FindFirstChild("Lightning Shock") 
				or SkillList:FindFirstChild("Water Bullet") or SkillList:FindFirstChild("Fireball")
				or SkillList:FindFirstChild("Earth Pillar") or SkillList:FindFirstChild("Robot Modification") 
				or SkillList:FindFirstChild("Sealing 1") then

				CanLearn = false;
			end
		end

		if Jutsu.Name == "Sealing 1" then
			if SkillList:FindFirstChild("Clone Jutsu") or SkillList:FindFirstChild("Medical Ninjutsu")
				or SkillList:FindFirstChild("Wind Slash") or SkillList:FindFirstChild("Lightning Shock") 
				or SkillList:FindFirstChild("Water Bullet") or SkillList:FindFirstChild("Fireball")
				or SkillList:FindFirstChild("Earth Pillar") or SkillList:FindFirstChild("Robot Modification") 
				or SkillList:FindFirstChild("Eight Gates") then

				CanLearn = false;
			end
		end

		if SkillList:FindFirstChild("Eight Gates") then
			if not (Jutsu.Name == "Reverse Lotus" or Jutsu.Name == "Gate of Limit" or Jutsu.Name == "Eight Gates" or
				Jutsu.Name == "Gate of View" or Jutsu.Name == "Primary Lotus" or Jutsu.Name == "Primary Lotus" or 
				Jutsu.Name == "Gate of Wonder" or Jutsu.Name == "Gate of Death" or Jutsu.Name == "Gates Mastery" or
				Jutsu.Name == "Dosaku" or Jutsu.Name == "Demon Flip" or Jutsu.Name == "Dynamic Entry" or Jutsu.Name == "Primary Lotus") then

				if not (game.ReplicatedStorage.keks:FindFirstChild(Jutsu.Name, true) or 
					Jutsu.Requirements:FindFirstChild("Kekkei").Value ~= 0) then

					CanLearn = false;
				end
			end
		end

		if SkillList:FindFirstChild("Sealing 1") then
			if not (Jutsu.Name == "Barrier Seal" or Jutsu.Name == "Sealing Rune" or Jutsu.Name == "Sensing Barrier" or Jutsu.Name == "Sealing 2" or Jutsu.Name == "Reaper Death Seal" or Jutsu.Name == "Sealing 3" or Jutsu.Name == "Chakra Draining Seal" or Jutsu.Name == "Four Violet Flames Formation" or Jutsu.Name == "Four Red Yang Formation") then

				if not (game.ReplicatedStorage.keks:FindFirstChild(Jutsu.Name, true) or 
					Jutsu.Requirements:FindFirstChild("Kekkei").Value ~= 0) then

					CanLearn = false;
				end
			end
		end

		if CanLearn == true then
			print'LearnedJutsu'
			local x = Instance.new("IntValue")
			x.Name = JutsuName
			x.Parent = SkillList
			spentpoints.Value = spentpoints.Value - Jutsu.Cost.Value
			print('You learned ',JutsuName,', Your available skillpoints are now ', statpoints.Value+spentpoints.Value)
			_G.LogPlayer(Player, JutsuName,"skilltree")
			checktools(Player)
			if Player.PlayerGui:FindFirstChild("Jutsu") then
				Player.PlayerGui.Jutsu["LocalScript"].UnlockEffect:FireClient(Player, Jutsu)
			end
		end
	end
end)