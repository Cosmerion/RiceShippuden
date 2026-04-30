local function mainFunc(item,lifeTime)
	if not item or not lifeTime then
		return
	end
	if typeof(item) ~= "Instance" then
		return
	end
	delay(lifeTime,function()
		if item and item:IsDescendantOf(game) then
			item:Destroy()
		end
	end)
end

script.AddItem.Event:Connect(mainFunc)
_G.AddItem = function(item,lifeTime)
	script.AddItem:Fire(item,lifeTime)
end

local function bindToPlr(item,player)
	print("func",item,player)
	local con
	con = game.Players.PlayerRemoving:Connect(function(plr)
		print("funca1")
		if player.Name == plr.Name then
			print("funca2")
			if item and item.Parent then
				print("funca3")
				item:Destroy()
			end
		end
	end)
	item:GetPropertyChangedSignal("Parent"):Connect(function()
		if not item.Parent then
			print("funcb")
			if con then
				con:Disconnect()
			end
		end
	end)
end

script.BindToPlayer.Event:Connect(bindToPlr)
_G.BindToPlayer = function(item,player)
	print("Global",item,player)
	script.BindToPlayer:Fire(item,player)
end