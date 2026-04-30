local module = {}

module.Explosion = function(position, intensity, color, owner)
	color = color or Color3.fromRGB(255, 90, 35)
	
	local debris = game:GetService("Debris")
	
	local explosionpart = Instance.new("Part")
	explosionpart.Name = "ExplosionPart"
	explosionpart.BrickColor = BrickColor.new("Really black")
	explosionpart.FormFactor = "Symmetric"
	explosionpart.Size = Vector3.new(1, 1, 1)
	explosionpart.Anchored = true
	explosionpart.CanCollide = false
	explosionpart.TopSurface = "Smooth"
	explosionpart.BottomSurface = "Smooth"
	--explosionpart.Parent = workspace.Projectiles
	
	function explodething(explosionmodel)
		local e1 = explosionmodel:FindFirstChild("ExplosionCloud")
		local elight = e1:FindFirstChild("ExplosionLight")
		local e2 = explosionmodel:FindFirstChild("ExplosionBlast")
		local e3 = explosionmodel:FindFirstChild("ExplosionBorder")
		local mesh1 = e1:FindFirstChild("Mesh")
		--local mesh2 = e2:FindFirstChild("Mesh")
		local mesh3 = e3:FindFirstChild("Mesh")
		local int = intensity * 0.75
		local color = color
		
		local explosionsounds = {
			"rbxassetid://165970126",
			"rbxassetid://165970390"
		}
		e1.Transparency = 1
		e3.Transparency = 0.3
		e2.Transparency = 0
		
		local explosionsound = Instance.new("Sound")
		explosionsound.Name = "ExplosionSound"
		explosionsound.SoundId = explosionsounds[math.random(1, #explosionsounds)]
		explosionsound.Volume = 2
		explosionsound.Pitch = math.random(90, 135)/100
		explosionsound.Parent = e1
		explosionsound:Play()
		
		local mesh1scale = Vector3.new(int*3, int*4.5, int*2.5)
		local mesh2scale = Vector3.new(int*2.5, int*3.5, int*2.5)
		local mesh3scale = Vector3.new(int*-4, int*4.6, int*3) 
		
		local TweenService = game:GetService("TweenService")
		local tweenInfo = TweenInfo.new(1,	Enum.EasingStyle.Quint, Enum.EasingDirection.Out) 
		
		game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(mesh1, {0.5},{Scale=mesh1scale*2})
		game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(e2, {0.5},{Size=mesh2scale*2})
		game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(mesh3, {0.5},{Scale=mesh3scale*2})
		game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(e1, {2},{Transparency=1})
		game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(e2, {2},{Transparency=1})
		game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(e3, {4},{Transparency=1})
		game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(elight, {0.5},{Range=int*3})
		wait(0.5)
		game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(elight, {0.5},{Range=0})
		--wait(0.2)
		game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(mesh3, {3},{Scale=mesh3scale*2.5})
		game.ReplicatedStorage.Remotes.ClientTween:FireAllClients(e2, {3},{Size=mesh2scale*2.25})
		--make them appear
		wait(3)
		explosionmodel:Destroy() 
	end
	local function createExplosion()
		local explosionmodel = Instance.new("Model")
		explosionmodel.Name = "Explosion"
		explosionmodel.Parent = workspace.Projectiles
		game.Debris:AddItem(explosionmodel,6)
	
		local e1 = explosionpart:clone()	-- Cloud
		e1.Name = "ExplosionCloud"
		local mesh1 = Instance.new("SpecialMesh")
		mesh1.MeshId = "http://www.roblox.com/asset/?id=111820358"
		mesh1.TextureId = "http://www.roblox.com/asset/?id=176055041"
		mesh1.VertexColor = Vector3.new(color.r, color.g, color.b)
		mesh1.Parent = e1
		local elight = Instance.new("PointLight")
		elight.Name = "ExplosionLight"
		elight.Color = color
		elight.Brightness = 1.5
		elight.Range = 0
		elight.Parent = e1
	
		local e2 = script.Boom:Clone()	-- Blast
		e2.Name = "ExplosionBlast"
		e2.Color = color
		e2.Material = Enum.Material.Neon
	
		local e3 = e1:clone() -- Border
		e3.Name = "ExplosionBorder"
		e3.Transparency = 0.3
		local mesh3 = e3:FindFirstChild("Mesh")
		mesh3.VertexColor = Vector3.new(0, 0, 0)
	
		e1.CFrame = CFrame.new(position + Vector3.new(0, intensity/3,0)) * CFrame.Angles(0, math.random(-180, 180), 0)
		e2.CFrame = e1.CFrame * CFrame.new(intensity*0.12, intensity*1.25, intensity*0.12)
		e3.CFrame = e1.CFrame * CFrame.Angles(0, math.random(-180, 180), 0)
		e1.Parent = explosionmodel
		e2.Parent = explosionmodel
		e3.Parent = explosionmodel
		
		spawn(function()	
			explodething(explosionmodel)
		end)
	end
	createExplosion()
end

return module
