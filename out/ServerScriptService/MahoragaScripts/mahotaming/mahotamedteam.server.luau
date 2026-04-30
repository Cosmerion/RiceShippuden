-- Assuming you have already created the RemoteEvent
local remoteEvent = game.ReplicatedStorage:WaitForChild("MahoTame")

-- Dictionary to store the original team of each player
local originalTeams = {}

-- Function to handle when the RemoteEvent is triggered
local function onRemoteEventTriggered(player)
	-- Get the team you want to add the player to (replace "YourTeamName" with the name of your team)
	local team = game:GetService("Teams"):FindFirstChild("TenShadowsUser")

	if team then
		-- Store the player's original team
		originalTeams[player] = player.Team

		-- Add the player to the team
		player.Team = team

		-- Return the player to their original team after 230 seconds
		wait(230)

		-- Check if the original team still exists (in case it was deleted)
		if originalTeams[player] and originalTeams[player].Parent then
			player.Team = originalTeams[player]
		else
			-- If the original team doesn't exist, remove the player from any team
			player.Team = nil
		end

		-- Remove the player from the originalTeams dictionary
		originalTeams[player] = nil
	else
		warn("Team not found!")
	end
end

-- Connect the function to the RemoteEvent's OnServerEvent event
remoteEvent.OnServerEvent:Connect(onRemoteEventTriggered)
