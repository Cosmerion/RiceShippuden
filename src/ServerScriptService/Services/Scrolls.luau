local module = {}
local webHook = require(game.ServerScriptService:WaitForChild("Services").WebhookService)
local url = "https://discord.com/api/webhooks/1486355189358399701/k_qae_k_gNB_jS0S6AkkJrLKsbrcBUIgBIQxEj1VQoA3ks4HKzq4dfDTMjK3s0Lq60M9"

module.Common = {
	"Respec Scroll",
	"Wipe Scroll",
	"Scroll of Knowledge",
	--"Forbidden Ressurrection Technique"
}

module.Uncommon = {
	--"Rasengan",
	"Body Flicker",
	"Headhunter",
	"Fuma Shuriken",
	--"Curse of the Hokage",
	--"Lightning Fast Summoning",
}

module.Rare = {
	--"Summoning: Giant Slug",
	"Demon Flip",
	"Multiple Shadow Clones",
	"Gates Scroll",
	--"Seven Heavens Breathing"
}

function module.GiveSkill(player, rarity)
	local rarityTable = module[rarity]
	local skill = rarityTable[math.random(1,#rarityTable)]
	local data = game.ServerStorage.PlayerData:FindFirstChild(player.Name)

	if data then
		if data.Skills:FindFirstChild(skill) then
			local tries = 0
			repeat
				skill = rarityTable[math.random(1,#rarityTable)]
				tries = tries + 1
			until not data.Skills:FindFirstChild(skill) or tries >= 20
		end

		local value = Instance.new("Folder")
		value.Name = skill
		value.Parent = data.Skills
		local svalue = Instance.new("Folder")
		svalue.Name = "ScrollLearned"
		svalue.Parent = data.Skills
		webHook:Send(url, player.Name.." has used a "..rarity.." skill scroll and learned the "..skill.." technique.")
	end
end

return module