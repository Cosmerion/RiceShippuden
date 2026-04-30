local morphsConfig = require(game.ServerScriptService.Config.MorphsConfig)
local WeldService = require(game.ServerScriptService.Services.CosmeticWeldService)

local module = function(plr, targets, value)
	if plr:GetRankInGroup(script.Parent:GetAttribute("GroupID")) < script:GetAttribute("RankRequired") then return end
	if targets == nil then return end
	if value == nil then return end
	if not morphsConfig[value] then return end
	
	local cfg = morphsConfig[value]
	
	for _,v in pairs(targets) do
		local targetData = game.ServerStorage.PlayerData:FindFirstChild(v.Name)
		
		if cfg.Name and cfg.Name ~= "" then
			targetData:FindFirstChild("Name").Value = cfg.Name
		end
		
		if cfg.Gender then
			targetData:FindFirstChild("Gender").Value = cfg.Gender
		end
		
		if cfg.Rank then
			targetData.Rank.Value = cfg.Rank
		end
		
		if cfg.Clan() then
			targetData.Clan.Value = cfg.Clan()
		end
		if cfg.Title and cfg.Title ~= "" then
			targetData.Title.Value = cfg.Title
		end
		if cfg.Skillpoints then
			targetData.SkillPoints.Value = cfg.Skillpoints
		end
		if #cfg.Inventory > 0 then
			for i=1, #cfg.Inventory do
				if game.ServerStorage.Tools:FindFirstChild(cfg.Inventory[i]) then
					local toolCopy = game.ServerStorage.Tools:FindFirstChild(cfg.Inventory[i]):Clone()
					print(toolCopy)
					toolCopy.Parent = v.Backpack
				end
			end
		end
		if #cfg.Skills > 0 then
			for i=1, #cfg.Skills do
				local newSkill = Instance.new("Folder")
				newSkill.Name = cfg.Skills[i]
				newSkill.Parent = targetData.Skills
			end
		end
		if cfg.Hairs then
			targetData.Hair.Value = cfg.Hairs
		end
		if cfg.Shirt then
			targetData.Shirt.Value = "http://www.roblox.com/asset/?id="..cfg.Shirt
		end
		if cfg.Pants then
			targetData.Pants.Value = "http://www.roblox.com/asset/?id="..cfg.Pants
		end
		
		if #cfg.Hats > 0 then
			for i = 1, #cfg.Hats do
				local hatModel = game:GetService("InsertService"):LoadAsset(cfg.Hats[i])
				local newHat = hatModel:FindFirstChildOfClass("Accessory")
				newHat.Parent = v.Character
			end
		end
		
		if #cfg.Morph > 0 then
			for i = 1, #cfg.Morph do
				WeldService.accessoryWeld(v.Character, cfg.Morph[i] )	
			end
			
		end
		
		--v:LoadCharacter()
	end
	return true
end

return module
