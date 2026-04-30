local ChooseRarity = function(Times)
	local total = 0;
	for i, v in pairs(Times) do
		total = total + i
	end
	return require(script.Parent).WeightedRandom(Times, total)
end

return ChooseRarity