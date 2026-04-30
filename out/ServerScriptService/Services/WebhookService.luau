--[[WARNING!!! MAKE SURE THIS MODULE IS IN SERVER STORAGE OR SERVER SCRIPT SERVICE]]

-- This module was created by LuaScape

--webhook.lewistehminerz.dev


---------------------------------------------------------------------------------------

local webhookService = {}

local HttpService = game:GetService("HttpService")

local function format(num, digits)
	return string.format("%0" .. digits .. "i", num)
end

function webhookService:Send(url, message)
	
	local Data = {
		["content"] = message
	}
	
	local EmbedData = HttpService:JSONEncode(Data)

	task.spawn(function()
		for i = 1, 5 do
			local Success, Error = pcall(function()
				HttpService:PostAsync(url, EmbedData)
			end)
			if not Success then
				warn("[" .. url .. "]: Webhook error: " .. Error)
				task.wait(i * 2)
			else
				break
			end
		end
	end)
end

return webhookService