local module = {}
local RR3 = require(game.ReplicatedStorage.Service.RotatedRegion3)

module.HitBox = function(character, CF, Size, Info)
	local Info = Info or {}
	local HitChars = {}
	
	if character:IsA("Player") then
		character = character.Character
	end
	local blacklist = {}
	if character.Name == "PuppetModel" and character.Parent:FindFirstChild("Humanoid") and character.Parent ~= workspace.Live then
		blacklist[character.Parent] = true
	end
	if character:FindFirstChild("Owner") and character.Owner.Value then
		blacklist[game.Players[character.Owner.Value].Character] = true
	end
	local tool = character:FindFirstChildOfClass("Tool")
	if tool and tool:FindFirstChild("PuppetObject") then
		local model = tool.PuppetObject.Value
		blacklist[model] = true
	end

	for i,v in pairs(game.Workspace.Live:GetChildren()) do
		local can = true
		local only = v:FindFirstChild("OnlyAttackableBy")
		if only and only.Value ~= character then
			can = false
		end 

		if character:FindFirstChild("Effects") then
			local only = character:FindFirstChild("CanOnlyAttack")
			if only and only.Value ~= v then
				can = false
			end
		end
		
		if v:GetAttribute("JinBeast") then
			local Region = RR3.new(CF,Vector3.new(1,1,1)*Size)
			for i,hit in pairs(Region:FindPartsInRegion3WithWhiteList({workspace.Live})) do
				if can and blacklist[hit.Parent]~=true and hit.Parent:FindFirstChild("Humanoid") and hit.Parent ~= character and not table.find(HitChars,hit.Parent) then
					table.insert(HitChars, hit.Parent)
				end
			end
		else
			if can and blacklist[v]~=true and v:FindFirstChild("HumanoidRootPart") and v ~= character and not v:FindFirstChild("Carried") and not v:FindFirstChild("Invis") and not v:FindFirstChild("iFrame") and (not v:FindFirstChild("iFrameE") or Info.IgnoreHydro) then
				local ignore = false
				if game.Players:GetPlayerFromCharacter(character) then
					--	print("Real Plaaayer")
					ignore = true
				end

				if v.Name ~= character.Name or ignore then
					for i,part in pairs(v:GetChildren()) do

						if part:IsA("BasePart") and part.Name ~= "Back" then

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
	
		for i,v in pairs(char:GetChildren()) do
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
	pcall(function()
		if (character.HumanoidRootPart.Position - v.HumanoidRootPart.CFrame * CFrame.new(0,0,4.75).Position).magnitude < 5.5 then
			behindd = true
		end
	end)
	return behindd
end

module.CanTouch = function(character,creator)
	
	if creator then
		if creator:FindFirstChild("Invis") then
			return false
		end
	end
	
	if not character:FindFirstChild("Effects") then return false end
	
	if character:FindFirstChild("Invis") or character:FindFirstChild("iFrame") or character:FindFirstChild("iFrameE") then
		return false
	else
		return true
	end
	
end

return module
