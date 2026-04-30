local module = {}

module.CheckClanPath = function(clan)
	if clan ~= "Miyajima" and clan ~= "Hoshigaki" and clan ~= "Kamizuru" then
		return
	else
		print("hasprogression")
	end
end

module.GetProg = function(clan)
	local ProgressionTable = {
		["Kamizuru"] = {
			[1] = {
				Name = "Honey",
				Hint = "Your bees have become increasingly immersive and aggressive in safeguarding their hives.",
				Skills = {
					[1] = {
						SkillName = "Honey Leaks",
						Description = "Your beehive releases honey, enticing and affecting foes with its honeyed allure, stirring the bees within to become increasingly aggressive.",
						EXPToUnlock = 250
					}
				}	
			},
			[2] = {
				Name = "Poison",
				Hint = "You've mastered the art of imbuing your bees with toxic potency, reportedly causing adversaries to succumb, sometimes even to the point of collapse.",
				Skills = {
					[1] = {
						SkillName = "Poisonous Stinger",
						Description = "A poisonous bee's stinger injects venom into its victim when it stings. This venom can cause varying reactions depending on the species and the individual's sensitivity, ranging from mild pain, swelling, and itching to more severe allergic reactions or even systemic effects in extreme cases. The potency and effects of the venom can differ between bee species, making some stings more dangerous than others.",
						EXPToUnlock = 250
					}
				}	
			},
			[3] = {
				Name = "Servants",
				Hint = "The focus of your bees is on satisfying and defending their summoner.",
				Skills = {
					[1] = {
						SkillName = "Deathswarm",
						Description = "Bees that protect their exhibit a strong instinctual behavior known as queen guarding. They form a defensive barrier around you to shield you from potential threats such as predators or intruding bees from other colonies.",
						EXPToUnlock = 250
					}
				}	
			}
		},
		["Miyajima"] = {
			[1] = {
				Name = "Green",
				Hint = "The Crystal Release kekkei genkai has transformed into green-colored crystals, symbolizing its significantly enhanced endurance.",
				Skills = {
					[1] = {
						SkillName = "Crystal Hardening",
						Description = "Your crystals trap enemies for a longer duration.",
						EXPToUnlock = 250
					}
				}	
			},
			[2] = {
				Name = "Blue",
				Hint = "The Crystal Release kekkei genkai has evolved into blue-colored crystals, indicating their ability to drain chakra.",
				Skills = {
					[1] = {
						SkillName = "Crystal Leech",
						Description = "Your crystals learn to absorb enemies chakra.",
						EXPToUnlock = 250
					},
					[2] = {
						SkillName = "Crystal Attacks",
						Description = "Your crystals allow you to m1 enemies.",
						EXPToUnlock = 500
					}
				}	
			},
			[3] = {
				Name = "Red",
				Hint = "The Crystal Release kekkei genkai has shifted to red-colored crystals, embodying its newfound aggression.",
				Skills = {
					[1] = {
						SkillName = "Crystal Healing",
						Description = "Your crystals learn to absorb enemies health.",
						EXPToUnlock = 250
					}
				}	
			}
		},
		["Hoshigaki"] = {
			[1] = {
				Name = "Whale",
				Hint = "The whale shark prowls the depths with a mysterious, immense power that echoes through the oceans' secrets.",
				Skills = {
					[1] = {
						SkillName = "Whale Bullet",
						Description = "Summon a Whale that fires a Water Bullet.",
						EXPToUnlock = 250
					}
				}	
			},
			[2] = {
				Name = "Mako",
				Hint = "The mako shark slices through the water like a phantom, its speed cloaked in mystery and awe.",
				Skills = {
					[1] = {
						SkillName = "Mako Dive",
						Description = "You learn the ability to Travel on water a lot faster than normal sharks and convert your speed into an Attack.",
						EXPToUnlock = 250
					}
				}	
			}
			--[[[3] = {
				Name = "Great White",
				Hint = "You learn the ways of the Great White Shark.",
				Skills = {
					[1] = {
						SkillName = "Crystal Healing",
						Description = "Your crystals learn to absorb enemies health.",
						EXPToUnlock = 250
					}
				}	
			}]]--
		}
	}

	return ProgressionTable[clan]
end

return module
