local tbl = {}

for i,v in pairs(script:GetChildren()) do
	tbl[v.Name] = require(v)
end

return tbl