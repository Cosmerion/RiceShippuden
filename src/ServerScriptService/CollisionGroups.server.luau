local physicsService = game:GetService("PhysicsService")
physicsService:RegisterCollisionGroup("Players")
physicsService:RegisterCollisionGroup("Ragdoll")
physicsService:RegisterCollisionGroup("Kamui")
physicsService:RegisterCollisionGroup("Dive")
physicsService:RegisterCollisionGroup("Shark")
physicsService:RegisterCollisionGroup("Map")

physicsService:RegisterCollisionGroup("Water")
physicsService:RegisterCollisionGroup("WaterSummon")
physicsService:CollisionGroupSetCollidable("Water", "WaterSummon", false)



physicsService:CollisionGroupSetCollidable("Players", "Players", true)
physicsService:CollisionGroupSetCollidable("Ragdoll", "Players", false)
physicsService:CollisionGroupSetCollidable("Kamui", "Kamui", false)
physicsService:CollisionGroupSetCollidable("Kamui", "Players", false)
physicsService:CollisionGroupSetCollidable("Dive", "Players", false)
physicsService:CollisionGroupSetCollidable("Dive", "Dive", false)
physicsService:CollisionGroupSetCollidable("Dive", "Kamui", false)
physicsService:CollisionGroupSetCollidable("Ragdoll", "Kamui", false)
physicsService:CollisionGroupSetCollidable("Dive", "Ragdoll", false)
physicsService:CollisionGroupSetCollidable("Players", "Players", true)
physicsService:CollisionGroupSetCollidable("Shark", "Players", false)
physicsService:CollisionGroupSetCollidable("Shark", "Shark", true)

physicsService:RegisterCollisionGroup("NoCollision")
physicsService:CollisionGroupSetCollidable("NoCollision", "Default", false)
physicsService:CollisionGroupSetCollidable("NoCollision", "NoCollision", false)
physicsService:CollisionGroupSetCollidable("NoCollision", "Players", false)
physicsService:CollisionGroupSetCollidable("NoCollision", "Ragdoll", false)
physicsService:CollisionGroupSetCollidable("NoCollision", "Kamui", false)
physicsService:CollisionGroupSetCollidable("NoCollision", "Dive", false)

physicsService:RegisterCollisionGroup("Susano")
physicsService:CollisionGroupSetCollidable("Susano", "Default", false)
physicsService:CollisionGroupSetCollidable("Susano", "Players", false)
physicsService:CollisionGroupSetCollidable("Susano", "Ragdoll", false)
physicsService:CollisionGroupSetCollidable("Susano", "Kamui", false)
physicsService:CollisionGroupSetCollidable("Susano", "Dive", false)

game.Players.PlayerAdded:Connect(function(player)
	player.CharacterAdded:connect(function(char)
		local physicsService = game:GetService("PhysicsService")
		for i,v in pairs(char:GetDescendants()) do  
			if v:IsA("BasePart") then    
				v.CollisionGroup = "Players"
			end
		end
	end)
end)