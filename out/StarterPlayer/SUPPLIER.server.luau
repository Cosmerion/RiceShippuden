local failed = false
local village = "Stone"
local otherVillage = "Sand"
local rewardmulti = 1

local function giveRewards()
	local ecoInfo = game.ReplicatedStorage.EconomyInfo.Villages[village]
	local ecoInfo2 = game.ReplicatedStorage.EconomyInfo.Villages[otherVillage]

	local bankreward = ((ecoInfo2.Bank.Value * 0.1))
	if failed then
		ecoInfo.Bank.Value = math.max(ecoInfo.Bank.Value - bankreward, 0)
		ecoInfo2.Bank.Value = math.max(ecoInfo2.Bank.Value + (bankreward / 2), 0)
	else
		bankreward = bankreward * rewardmulti
		ecoInfo.Bank.Value = math.max(ecoInfo.Bank.Value + bankreward, 0)

		ecoInfo2.Bank.Value = math.max(ecoInfo2.Bank.Value - bankreward, 0)
	end

	local victim = failed and ecoInfo or ecoInfo2
	local winner = failed and ecoInfo2 or ecoInfo
	victim.ShopTax.Value = math.clamp(victim.ShopTax.Value + 20, 0, 200)
	victim.MissionTax.Value = math.clamp(victim.MissionTax.Value + 20, 0, 100)

	for i, item in ipairs(victim.Items:GetChildren()) do
		if item:IsA("IntValue") or item:IsA("NumberValue") then
			local itemInfo = require(game.ServerScriptService.PlayerInteraction.Economy.EconomyManager.Items[item.Name])
			local valuable = itemInfo.IsValuableItem
			local maxAmount = valuable and 2 or 5

			local old = item.Value
			local rngMax = valuable and 5 or 2
			rngMax = math.floor(rngMax * (2 - rewardmulti))
			for i = 1, maxAmount do
				local rng = math.random(1, rngMax)
				if rng == 1 then
					item.Value = math.max(item.Value - 1, 0)
				end
			end

			local lossage = old - item.Value
			print(victim.Name, "has lost", lossage, item.Name)

			local otherItem = winner.Items:FindFirstChild(item.Name)
			if otherItem then
				otherItem.Value= otherItem.Value + lossage
			end
		end
	end
end
giveRewards()