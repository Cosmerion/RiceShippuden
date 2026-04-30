-- support functions for GJK
-- Ego

local v3 = Vector3.new;
local dot = v3().Dot;

local cos = math.cos;
local sin = math.sin;
local min = math.min;
local abs = math.abs;
local huge = math.huge;
local sqrt = math.sqrt;
local atan2 = math.atan2;

local AXIS = v3(1, 0, 0);
local ORIGIN = v3(0, 0, 0);

-- math functions

local function rayPlane(p, v, s, n)
	local r = p - s;
	local t = -dot(r, n) / dot(v, n);
	return p + t * v, t;
end;

-- support functions

local function point(direction, p)
	return p;
end;

local function pointCloud(direction, cloud)
	local max, maxProj = nil, -huge;
	for i = 1, #cloud do
		local proj = dot(cloud[i], direction)
		if (proj > maxProj) then
			max = cloud[i];
			maxProj = proj;
		end;
	end;
	return max;
end;

local function cylinder(direction, cf, size)
	direction = cf:vectorToObjectSpace(direction);
	local radius = min(size.y, size.z);
	local dotT, cPoint = dot(direction, AXIS), v3(size.x, 0, 0);
	local h, t, final;
	if (dotT == 0) then
		final = direction.unit * radius;
	else
		cPoint = dotT > 0 and cPoint or -cPoint;
		h, t = rayPlane(ORIGIN, direction, cPoint, AXIS);
		local diff = h - cPoint;
		if (diff.magnitude > radius) then
			diff = diff.unit * radius;
		end;
		final = cPoint + diff;
	end;
	return cf:pointToWorldSpace(final);
end;

local function ellipsoid(direction, cf, size)
	direction = cf:vectorToObjectSpace(direction)
	local p0 = (size * direction).unit;
	return cf:pointToWorldSpace(size*p0);
end

return {
	pointCloud = pointCloud;
	cylinder = cylinder;
	ellipsoid = ellipsoid;
	point = point;
};