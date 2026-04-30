local serverFunctions = require(game.ServerScriptService.Functions)
local sharedFunctions = require(game.ReplicatedStorage.Shared)

function getBlindness(player)
	
	local dojutsu = {
		["1TomoeSharingan"] = true,
		["2TomoeSharingan"] = true,
		["3TomoeSharingan"] = true,
		["Byakugan"] = true,
		["Ketsuryugan"] = true,
		["RossLeftEye"] = true,
		["RossRightEye"] = true,
		["NormalMS"] = true,
		["NormalEternal"] = true
	}
	local leftBlindness = serverFunctions.GetStat(player,"LeftEyeBlindness")
	local leftType = serverFunctions.GetStat(player,"LeftEyeType")
	local leftOwner = serverFunctions.GetStat(player,"LeftEyeOwner")
	local rightBlindness = serverFunctions.GetStat(player,"RightEyeBlindness")
	local rightType = serverFunctions.GetStat(player,"RightEyeType")
	local rightOwner = serverFunctions.GetStat(player,"RightEyeOwner")
	
	if not leftBlindness or not leftType or not rightBlindness or not rightType then
		return {blindType = "None"}
	end
	local function getEyeBlindness(blindVal,eyeType)
		local blindness = blindVal or 0
		if eyeType == "None" then
			blindness = 1
		end
		return blindness
	end
	local leftEyeBlindness = getEyeBlindness(leftBlindness.Value,leftType.Value)
	local rightEyeBlindness = getEyeBlindness(rightBlindness.Value,rightType.Value)
	if (rightOwner.Value ~= player.UserId and dojutsu[rightType.Value]) then -- stolen dojutsu
		local fakeHead = sharedFunctions.GetFakeHead(player.Character)
		local colorDecal = fakeHead and fakeHead:FindFirstChild("RightColor")
		if colorDecal and colorDecal:FindFirstChild("NoBlink") then -- Eye Closed
			rightEyeBlindness = 1
		end
	end
	if (leftOwner.Value ~= player.UserId and dojutsu[leftType.Value]) then -- stolen dojutsu
		local fakeHead = sharedFunctions.GetFakeHead(player.Character)
		local colorDecal = fakeHead:FindFirstChild("LeftColor")
		if colorDecal and colorDecal:FindFirstChild("NoBlink") then -- Eye Closed
			leftEyeBlindness = 1
		end
	end
	if leftEyeBlindness == 0 and rightEyeBlindness ~= 0 then
		return {blindType = "Right", blindAmount = rightEyeBlindness}
	elseif rightEyeBlindness == 0 and leftEyeBlindness ~= 0 then
		return {blindType = "Left", blindAmount = leftEyeBlindness}	
	elseif leftEyeBlindness ~= 0 and rightEyeBlindness ~= 0 then
		local blindAmount = (leftEyeBlindness + rightEyeBlindness) / 2
		return {blindType = "Total", blindAmount = blindAmount, leftAmount = leftEyeBlindness, rightAmount = rightEyeBlindness}
	elseif leftEyeBlindness == 0 and rightEyeBlindness == 0 then
		return {blindType = "None"}
	end
	
end

return getBlindness