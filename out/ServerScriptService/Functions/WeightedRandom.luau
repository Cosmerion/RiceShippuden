local WeightedRandom = function(weights, total)
	local r = math.random() * total
	for i, v in pairs(weights) do
		r = r - i
		if r < 0 then
			return v
		end
	end
	error("Table is empty")
end

return WeightedRandom