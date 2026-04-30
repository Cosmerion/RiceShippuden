local HttpService = game:GetService("HttpService")

game.ReplicatedStorage:WaitForChild("Remotes"):WaitForChild("GetServerRegion").OnServerInvoke = function(player)

	local info = HttpService:GetAsync("http://ip-api.com/json/")
	if info then
		local decodedTbl = HttpService:JSONDecode(info)
		if typeof(decodedTbl) == "table" and decodedTbl["countryCode"] and decodedTbl["region"] and decodedTbl["timezone"] then
			return decodedTbl["countryCode"].. "-".. decodedTbl["region"].. " (".. decodedTbl["timezone"].. ")"
		end
	end
	return "Error"
end