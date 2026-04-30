local v3 = Vector3.new;
local dot = v3().Dot;
local cross = v3().Cross;

local unpack = unpack;
local insert = table.insert;
local remove = table.remove;

local function tripleProduct(a, b, c)
	-- (a x b) x c = b * (c . a) - a * (c . b)
	return b * dot(c, a) - a * dot(c, b);
end;

local function containsOrigin(simplex, direction)
	local a = simplex[#simplex];
	local a0 = -a;
	if (#simplex == 4) then
		local b, c, d = simplex[3], simplex[2], simplex[1];
		local ba, ca, da = b - a, c - a, d - a;
		local abc = cross(ba, ca);
		local adb = cross(da, ba);
		local acd = cross(ca, da); 
		abc = dot(abc, da) > 0 and -abc or abc;
		adb = dot(adb, ca) > 0 and -adb or adb;
		acd = dot(acd, ba) > 0 and -acd or acd;
		if (dot(abc, a0) > 0) then
			remove(simplex, 1);
			direction = abc;
		elseif (dot(adb, a0) > 0) then
			remove(simplex, 2);
			direction = adb;
		elseif (dot(acd, a0) > 0) then
			remove(simplex, 3);
			direction = acd;
		else
			return true;
		end;
	elseif (#simplex == 3) then
		local b, c = simplex[2], simplex[1];
		local ba, ca = b - a, c - a;
		local baPerp, caPerp = tripleProduct(ca, ba, ba), tripleProduct(ba, ca, ca);
		if (dot(baPerp, a0) > 0) then
			remove(simplex, 1);
			direction = baPerp;
		elseif (dot(caPerp, a0) > 0) then
			remove(simplex, 2);
			direction = caPerp;
		else
			local abc = ba:Cross(ca);
			if (dot(abc, a0) == 0) then return true; end;
			direction = (dot(abc, a0) > 0) and abc or -abc;
		end;
	else
		local b = simplex[1];
		local ba = b - a;
		direction = tripleProduct(ba, a0, ba);
	end;
	return false, direction;
end;

local function collision(A, B, supportA, supportB, direction)
	local simplex = {supportA(direction, unpack(A)) - supportB(-direction, unpack(B))};
	direction = -direction;
	while (true) do
		insert(simplex, supportA(direction, unpack(A)) - supportB(-direction, unpack(B)));		
		if (dot(simplex[#simplex], direction) < 0) then
			return false;
		else
			local pass, newDirection = containsOrigin(simplex, direction);
			if (pass) then return true; end;
			direction = newDirection;
		end;
	end;
end;

return collision;
