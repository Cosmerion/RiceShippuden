function IsImmune(enemyPlayer, from, info)
	if enemyPlayer and enemyPlayer.Character then
		local info = info or {}
		local eeffects = enemyPlayer.Character:FindFirstChild("Effects")
		local data = game.ServerStorage.PlayerData[enemyPlayer.Name]
	
		if data.RightEyeType.Value == "Rinnegan" or data.LeftEyeType.Value == "Rinnegan" then
			return true
		end
		if data.Skills:FindFirstChild("ImmuneToGenjutsu") or data.Morph.Value == "Itachi" then
			return true
		end
		if data.Village.Value == "Akatsuki" then
			return true
		end
		if eeffects:FindFirstChild("KetsuryuganOn") and (data.RightEyeType.Value:match("Ross") or data.RightEyeType.Value:match("Ross")) then
			return true
		end
		
		if info.IgnoreSharingan~= true and eeffects:FindFirstChild("SharinganOn") and (data.RightEyeType.Value == "3TomoeSharingan" or data.LeftEyeType.Value == "3TomoeSharingan" or data.LeftEyeType.Value:match("MS") or data.RightEyeType.Value:match("MS")) then
			if tick() - eeffects.LastSharinganRelease.Value > 30 then
				eeffects.LastSharinganRelease.Value = tick()
				return true
			end
		end
		if info.IgnoreSharingan ~= true and eeffects:FindFirstChild("JinCloak") then
			return true
		end
	end
end
return IsImmune