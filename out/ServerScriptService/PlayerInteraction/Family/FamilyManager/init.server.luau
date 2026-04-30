_G.UpdateFamily = function()
	warn("UpdateFamily function not loaded")
end

local FamilyCap = 12
local familyModule = require(script.Family)

function swap(array, index1, index2)
	array[index1], array[index2] = array[index2], array[index1]
end

function shuffle(array)
	local counter = #array
	while counter > 1 do
		local index = math.random(counter)
		swap(array, index, counter)
		counter = counter - 1
	end
end

function UpdateFamilyVisual(p,a)
	local familyArray = {}
	local data = game.ServerStorage.PlayerData:FindFirstChild(p.Name)
	if data and data:FindFirstChild("FamilyData") then
		for _,member in next, data.FamilyData:GetChildren() do
			local userId = member.UserId.Value
			local madeAt = member.MadeAt.Value
			local p2 = game.Players:GetPlayerByUserId(userId)

			if p2 then
				local data2 = game.ServerStorage.PlayerData:FindFirstChild(p2.Name)
				if a == true then
					--UpdateFamilyVisual(p2,false)
				end	
				if data2 then
					if data2.MadeAt.Value == madeAt then
						familyArray[#familyArray+1] = {
							Player=p2,
							Title=familyModule.Genderize(member.Title.Value, data2.Gender.Value, data.Age.Value - data2.Age.Value)
						}
					end
				end
			end
		end
		game.ReplicatedStorage.Remotes.UpdateFamily:FireClient(p, familyArray)
	end
end

function PlayerAdded(player)
	local playersInGame = game.Players:GetPlayers()
	shuffle(playersInGame)
	
	local dataFolder = game.ServerStorage.PlayerData:WaitForChild(player.Name,100)
	local FamilyID = dataFolder:WaitForChild("FamilyID")
	
	if #dataFolder.FamilyData:GetChildren() < FamilyCap then
		local FamilyArray = {}
		local function hasFamilyMember(title, gender)
			for _, member in next, FamilyArray do
				if member.Title == title and member.Gender == gender then
					return true
				end
			end
		end

		local function convertFamilyToFolder(Value)
			local newValue = Instance.new("Folder")
			newValue.Name = Value.UserId

			local userId = Instance.new("IntValue")
			userId.Name = "UserId"
			userId.Value = Value.UserId
			userId.Parent = newValue

			local title = Instance.new("StringValue")
			title.Name = "Title"
			title.Value = Value.Title
			title.Parent = newValue

			local clan = Instance.new("StringValue")
			clan.Name = "Clan"
			clan.Value = Value.Clan
			clan.Parent = newValue

			local name = Instance.new("StringValue")
			name.Name = "Gender"
			name.Value = Value.Gender
			name.Parent = newValue

			local madeAt = Instance.new("StringValue")
			madeAt.Name = "MadeAt"
			madeAt.Value = Value.MadeAt
			madeAt.Parent = newValue
			
		--[[local unique = Instance.new("StringValue")
			unique.Name = "UniqueID"
			unique.Value = Value.UniqueID
			unique.Parent = newValue]]
			
			local val = Instance.new("IntValue")
			val.Name = "FamilyID"
			val.Value = Value.FamilyID
			val.Parent = newValue

			return newValue
		end

		local function getFamilyMembers(p, title)
			local returnArray = {}
			local dataFolder2 = game.ServerStorage.PlayerData:FindFirstChild(p.Name)
			for _,member in next, dataFolder2.FamilyData:GetChildren() do
				if member.UserId.Value ~= player.UserId and not (title and member.Title ~= "Title") then
					returnArray[#returnArray+1] = {
						Gender=member.Gender.Value,
						Clan=member.Clan.Value,
						UserId=p.UserId,
						FamilyID=member.FamilyID.Value,
						MadeAt=member.MadeAt.Value,
					--	UniqueID=member.UniqueID.Value,
						Title=member.Title.Value
					}
				end
			end
			return returnArray
		end
			
		local function isFamily(p)
			local dataFolder2 = game.ServerStorage.PlayerData:FindFirstChild(p.Name)
			for _,member in next, dataFolder2.FamilyData:GetChildren() do
				if member.UserId.Value == player.UserId and member.MadeAt.Value == dataFolder.MadeAt.Value then
					return true
				end
			end
		end


		for _, p in next, playersInGame do
			local dataFolder2 = game.ServerStorage.PlayerData:FindFirstChild(p.Name)
			if dataFolder2 and p ~= player then
				--print("Datafolder found for " .. p.Name)
				if dataFolder2.Gender.Value ~= "Not Chosen" and dataFolder2.Clan.Value == dataFolder.Clan.Value and dataFolder2.FamilyID.Value == dataFolder.FamilyID.Value then
					--print("Family added between " .. player.Name .. " and " .. p.Name)
					local title;
					local ageDifference = math.abs(dataFolder2.Age.Value-dataFolder.Age.Value)
					
					if dataFolder2.Age.Value >= dataFolder.Age.Value + 17 and not hasFamilyMember("Parental", dataFolder2.Gender.Value) then
						title = "Parental"
					elseif dataFolder2.Age.Value >= dataFolder.Age.Value + 34 and not hasFamilyMember("Grandparent", dataFolder2.Gender.Value) then
						title = "Grandparent"
					elseif ageDifference < 9 then
						if (#getFamilyMembers(p, "Sibling") < 3) then
							title = "Sibling"
						end
					elseif (#getFamilyMembers(p, "Cousin") < 5) then
						title = "Cousin"
					end
					
					local iF = isFamily(p)
					--if iF then
					--	print("Is already family")
					--end
					
					if title and not iF then
						local member = {
							Gender=dataFolder2.Gender.Value,
							Clan=dataFolder2.Clan.Value,
							UserId=p.UserId,
							FamilyID=dataFolder2.FamilyID.Value,
							MadeAt=dataFolder2.MadeAt.Value,
							Title=title
						}
						FamilyArray[#FamilyArray+1] = member

						local playerMember = {
							Gender=dataFolder.Gender.Value,
							Clan=dataFolder.Clan.Value,
							UserId=player.UserId,
							FamilyID=dataFolder.FamilyID.Value,
							MadeAt=dataFolder.MadeAt.Value,
							Title=familyModule.ConvertTitle(title, "Child")
						}
						convertFamilyToFolder(playerMember).Parent = dataFolder2.FamilyData

						if title and title ~= "Cousin" then
							local family2 = getFamilyMembers(p)
							if family2 then
								for _, member in next, family2 do
									member.Title = familyModule.ConvertTitle(member.Title, title)
									FamilyArray[#FamilyArray+1] = member
								end
							end
						--else
						--	print("No title.")
						end
					end
				end
			end
		end
		
		for _, member in next, FamilyArray do
			local folder = convertFamilyToFolder(member)
			folder.Parent = dataFolder.FamilyData
		end
	end
	wait(3)
	UpdateFamilyVisual(player,true)
end
for _,v in next, game.Players:GetPlayers() do
	PlayerAdded(v)
end
game.Players.PlayerAdded:Connect(PlayerAdded)
_G.UpdateFamily = PlayerAdded

workspace.Alive.ChildAdded:Connect(function()
	for _,p in next, game.Players:GetPlayers() do
		UpdateFamilyVisual(p)
	end
end)
for _,p in next, game.Players:GetPlayers() do
	UpdateFamilyVisual(p)
end