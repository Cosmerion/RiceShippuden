local Commands = {}

setmetatable(Commands,{
	__index = function(tbl,index)
		--print(tbl, index, typeof(index))
		if typeof(index) == "string" then
			local module = script:FindFirstChild(index)
			if module then
				rawset(Commands,index,require(module))
			end
			return rawget(Commands,index)
		end
	end	
})

return Commands
