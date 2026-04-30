local module = function(plr, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	
	if not value then
		if game.SoundService:FindFirstChild("AdminSound") then
			if game.SoundService:FindFirstChild("AdminSound"):FindFirstChild("AdminPitch") then
				game.SoundService:FindFirstChild("AdminSound"):FindFirstChild("AdminPitch"):Destroy()
			end
		end
	end
	
	if game.SoundService:FindFirstChild("AdminSound") then
		local pitch = Instance.new("PitchShiftSoundEffect")
		pitch.Name = "AdminPitch"
		pitch.Octave = value
		pitch.Parent = game.SoundService:FindFirstChild("AdminSound")
	end
	
	return true
end

return module
