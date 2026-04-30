local MarketPlaceService = game:GetService("MarketplaceService")
local RunService = game:GetService("RunService")
local isReserved = game.PrivateServerId ~= "" and game.PrivateServerOwnerId == 0
local TeleportService = game:GetService("TeleportService")
local PDHandler = require(game.ServerScriptService.Services.PDs)

local TeleportTypeFunctions = {
	PD = function(Player, TpInfo)
		PDHandler.StartPD()
	end
}

game.Players.PlayerAdded:connect(function(plr)
	
	if plr.UserId < 0 then return end
	
	local TeleportData = plr:GetJoinData().TeleportData
	
	if not isReserved then

		if TeleportData.NoPds then
			game.ServerScriptService.NoPds.Value = true
		end

		if TeleportData.TeleportInfo then
			if TeleportTypeFunctions[TeleportData.TeleportInfo.Type] then
				print("Teleport Info Found")
				TeleportTypeFunctions[TeleportData.TeleportInfo.Type](plr, TeleportData.TeleportInfo)
			end
		end
	else
		print("not reserved")
	end
end)