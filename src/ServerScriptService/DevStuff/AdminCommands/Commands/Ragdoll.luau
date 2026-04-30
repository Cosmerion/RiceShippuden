local module = function(plr, targets, duration)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return print(1) end
	if duration == nil then duration = "5" end
	local packet = {
		element = "Chakra",
		typee = "Chakra",
		damage = 1,
		stun = tonumber(duration),
		speed = 0,
		knockback = nil,
		knockbackduration = 0,
		blockable = false,
		blockbreak = true,
		ragdoll = true,
		subbable = false,
	}
	for i,v in pairs(targets) do
		require(game.ServerScriptService.Services.DamageService).damage(plr,v.Character,packet)
	end
	return true
end	

return module
