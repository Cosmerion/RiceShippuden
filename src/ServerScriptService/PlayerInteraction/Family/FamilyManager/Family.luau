local module = {}

local convert = {
	["Parental"] = {
		["Parental"]= "Grandparent",
		["Sibling"]= "UncleAunt",
		["Grandparent"]= "Ancestor",
		["Child"]= "Sibling",
		["Partner"]= "Parental",
	},
	["Grandparent"] = {
		["Parental"]= "Ancestor",
		["Sibling"]= "GrandUncleAunt",
		["Grandparent"]= "Ancestor",
		["Child"]= "Parent",
		["Partner"]= "Grandparent",
	},
	["Child"] = {
		["Parental"] = "Child",
		["Sibling"]= "Sibling",
		["UncleAunt"] = "NephewNiece",
		["Grandparent"] = "Grandchild"
	}
}

function module.ConvertTitle(Title, FromTitle)
	return convert[FromTitle][Title] or Title
end

local GenderedPronouns = {
	["Parental"] = {
		["Male"] = "Father",
		["Female"] = "Mother"
	},
	["Child"] = {
		["Male"] = "Son",
		["Female"] = "Daughter"
	},
	["UncleAunt"] = {
		["Male"] = "Uncle",
		["Female"] = "Aunt"
	},
	["NephewNiece"] = {
		["Male"] = "Nephew",
		["Female"] = "Niece"
	},
	["GrandUncleAunt"] = {
		["Male"] = "Granduncle",
		["Female"] = "Grandaunt"
	},
	["Grandparent"] = {
		["Male"] = "Grandfather",
		["Female"] = "Grandmother"
	},
	["Partner"] = {
		["Male"] = "Husband",
		["Female"] = "Wife"
	},
	["Sibling"] = {
		["Male"] = "Brother",
		["Female"] = "Sister"
	}
}

function module.Genderize(Title, Gender, AgeDiff)
	if GenderedPronouns[Title] then
		local pronoun = GenderedPronouns[Title][Gender] or Title
		if Title == "Sibling" then
			if AgeDiff == 0 then
				pronoun = "Twin "..pronoun
			elseif AgeDiff > 0 then
				pronoun = "Younger "..pronoun
			elseif AgeDiff < 0 then
				pronoun = "Older "..pronoun
			end
		end
		return pronoun
	else
		return Title
	end
--	return Title
end

return module
