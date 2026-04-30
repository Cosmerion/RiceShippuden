local Setting = {
	["Cooldown"] = 1,
	["Duration"] = 60,
	["HitboxRange"] = Vector3.new(400,200,400),
	["VisualRange"] = 400,
	["Damage"] = 20, -- 0.05 Second per hit
	["Moveable"] = true,
	["SlashPerRound"] = 10, -- How many slash there is per round (0.05 second)
	["Rock"] = 2, -- Level of how many rock appear (2 = Normal 1 = Less rock 0 = no rock)
	["StunTime"] = 0.2,-- Added Stun Time setting
}

return Setting
