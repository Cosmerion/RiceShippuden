local module = {}

module.HitBox = function(character, CF, Size, Info)
	local Info = Info or {}
	local HitChars = {}
	
	if character:IsA("Player") then
		character = character.Character
	end
	
	local blacklist = {}
	
	if character.Name == "PuppetModel" and character.Parent:FindFirstChild("Humanoid") and character.Parent ~= workspace.Alive then
		blacklist[character.Parent] = true
	end
	
	if not Info["HitSelf"] then
		blacklist[character] = true
	end
	
	if character:FindFirstChild("Owner") and character.Owner.Value then
		blacklist[game.Players[character.Owner.Value].Character] = true
	end
	
	
	local tool = character:FindFirstChildOfClass("Tool")
	if tool and tool:FindFirstChild("PuppetObject") then
		local model = tool.PuppetObject.Value
		blacklist[model] = true
	end
	
	for i,v in pairs(game.Workspace.Alive:GetChildren()) do
		local can = true
		if not v:FindFirstChild("Effects") then
			Instance.new("Folder",v).Name = "Effects"
		end
		local only = v:FindFirstChild("Effects") and v.Effects:FindFirstChild("OnlyAttackableBy")
		if only and only.Value ~= character then
			can = false
		end 
		
		if Info["NoSquad"] then
		--	print("Yerr")
			for i,party in pairs(game.ReplicatedStorage.PartySystem.Parties:GetChildren()) do
				if party:FindFirstChild("Members") then
				--	print("yerr")
					if party.Members:FindFirstChild(v.Name) and party.Members:FindFirstChild(character.Name) then
					--	print("Yeee")
						can = false
					end
				end
			end
		end
		
		if character:FindFirstChild("Effects") then
			local only = character.Effects:FindFirstChild("CanOnlyAttack")
			if only and only.Value ~= v then
				can = false
			end
		end
		if can and blacklist[v] ~= true and v:FindFirstChild("HumanoidRootPart") and not v.Effects:FindFirstChild("Carried") and not v.Effects:FindFirstChild("Invis") and not v.Effects:FindFirstChild("iFrame") and (not v.Effects:FindFirstChild("iFrameE") or Info.IgnoreHydro or character.Effects:FindFirstChild("Electric")) then
			local ignore = false
			if game.Players:GetPlayerFromCharacter(character) then
			--	print("Real Plaaayer")
				ignore = true
			end
			
			if v.Name ~= character.Name or ignore then
				if v.Effects:FindFirstChild("TransformedintoYeti") then
					for i,part in pairs(v.Yeti:GetChildren()) do
						if part:IsA("BasePart") and part.Name ~= "Back" and part.Name ~= "Fox" then
							if (CF.Position - part.Position).magnitude < Size then
								table.insert(HitChars, v)
							end
						end
					end
				else
					for i,part in pairs(v:GetChildren()) do
						if part:IsA("BasePart") and part.Name ~= "Back" and part.Name ~= "Fox" then
							if (CF.Position - part.Position).magnitude < Size then
								table.insert(HitChars, v)
							end
						end
					end
				end
			end
		end
	end
	return HitChars
end

module.StopBlock = function(char)
	if char:FindFirstChild("Effects") then
		for i,v in pairs(char.Effects:GetChildren()) do
			if v:FindFirstChild("Block") then
				v:Destroy()
			end
		end
		
		for i,v in pairs(char.Humanoid:GetPlayingAnimationTracks()) do
			if v.Name == "Block" then
				v:Stop()
			end
		end
	end
end

module.getBehind = function(character,v)
	local behindd = false
	if (character.HumanoidRootPart.Position - v.HumanoidRootPart.CFrame * CFrame.new(0,0,4.75).Position).magnitude < 5.5 then
		behindd = true
	end
	return behindd
end

module.getPartBehind = function(part,v)
	local behindd = false
	if (part.Position - v.HumanoidRootPart.CFrame * CFrame.new(0,0,4.75).Position).magnitude < 5.5 then
		behindd = true
	end
	return behindd
end

module.CanTouch = function(character,creator,bool)
	if creator then
		if creator.Effects:FindFirstChild("Invis") then
			return false
		end
	end
	if not character:FindFirstChild("Effects") then return false end
	
	if character.Effects:FindFirstChild("Invis") or character.Effects:FindFirstChild("iFrame") or character.Effects:FindFirstChild("iFrameE") then
		if character:FindFirstChild("iFrameE") then
			if not bool then
				return false
			else
				if not character.Effects:FindFirstChild("Invis") and not character.Effects:FindFirstChild("iFrame") then
					return true
				end
			end
		else
			return false
		end
	else
		return true
	end
end

return module
