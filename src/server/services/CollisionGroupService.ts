import { Service, OnInit } from "@flamework/core";
import { PhysicsService, Players } from "@rbxts/services";

const GROUPS = [
	"Players", "Ragdoll", "Kamui", "Dive", "Shark",
	"Map", "Water", "WaterSummon", "NoCollision", "Susano",
];

@Service()
export class CollisionGroupService implements OnInit {
	onInit() {
		for (const group of GROUPS) {
			PhysicsService.RegisterCollisionGroup(group);
		}

		PhysicsService.CollisionGroupSetCollidable("Water", "WaterSummon", false);
		PhysicsService.CollisionGroupSetCollidable("Players", "Players", true);
		PhysicsService.CollisionGroupSetCollidable("Ragdoll", "Players", false);
		PhysicsService.CollisionGroupSetCollidable("Kamui", "Kamui", false);
		PhysicsService.CollisionGroupSetCollidable("Kamui", "Players", false);
		PhysicsService.CollisionGroupSetCollidable("Dive", "Players", false);
		PhysicsService.CollisionGroupSetCollidable("Dive", "Dive", false);
		PhysicsService.CollisionGroupSetCollidable("Dive", "Kamui", false);
		PhysicsService.CollisionGroupSetCollidable("Ragdoll", "Kamui", false);
		PhysicsService.CollisionGroupSetCollidable("Dive", "Ragdoll", false);
		PhysicsService.CollisionGroupSetCollidable("Shark", "Players", false);
		PhysicsService.CollisionGroupSetCollidable("Shark", "Shark", true);
		PhysicsService.CollisionGroupSetCollidable("NoCollision", "Default", false);
		PhysicsService.CollisionGroupSetCollidable("NoCollision", "NoCollision", false);
		PhysicsService.CollisionGroupSetCollidable("NoCollision", "Players", false);
		PhysicsService.CollisionGroupSetCollidable("NoCollision", "Ragdoll", false);
		PhysicsService.CollisionGroupSetCollidable("NoCollision", "Kamui", false);
		PhysicsService.CollisionGroupSetCollidable("NoCollision", "Dive", false);
		PhysicsService.CollisionGroupSetCollidable("Susano", "Default", false);
		PhysicsService.CollisionGroupSetCollidable("Susano", "Players", false);
		PhysicsService.CollisionGroupSetCollidable("Susano", "Ragdoll", false);
		PhysicsService.CollisionGroupSetCollidable("Susano", "Kamui", false);
		PhysicsService.CollisionGroupSetCollidable("Susano", "Dive", false);

		Players.PlayerAdded.Connect((player) => {
			player.CharacterAdded.Connect((char) => {
				for (const v of char.GetDescendants()) {
					if (v.IsA("BasePart")) v.CollisionGroup = "Players";
				}
			});
		});
	}
}
