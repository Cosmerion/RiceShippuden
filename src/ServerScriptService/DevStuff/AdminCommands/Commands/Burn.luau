local DamageService = require(game.ServerScriptService.Services.DamageService)
local module = function(plr, targets, duration)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
		if targets == nil then return print(1) end
		if duration == nil then return print(2) end
		local packet = {
			element = "Burn",
			typee = "Burn",
			damage = 1,
			stun = 0,
			speed = 0,
			knockback = nil,
			knockbackduration = 0,
			blockable = false,
			blockbreak = true,
			ragdoll = true,
			subbable = false,
			burntime = tonumber(duration),
		}
		for i,v in pairs(targets) do
			DamageService.damage(plr,v.Character,packet)
		
	end
end


	



return module
