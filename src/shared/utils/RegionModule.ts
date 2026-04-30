/**
 * RegionModule.ts
 * Converted from RegionModule.luau by AxisAngle (Trey Reynolds)
 * Original documentation: http://www.roblox.com/item.aspx?id=227509468
 *
 * A rotated-region detection library that supports box/sphere/point collision
 * tests in world space using oriented bounding boxes (OBBs).
 *
 * Region constructors:
 *   newRegion(cf, size)   – create a Region from a CFrame + size
 *   fromPart(part)        – create a Region from a BasePart
 *
 * Region methods (called on the returned object):
 *   cast(ignore?)         – returns all BaseParts inside the region
 *   castPart(part)        – true if a single part overlaps the region
 *   castParts(parts)      – filters a list to those inside the region
 *   castPoint(point)      – true if a Vector3 point is inside the region
 *   castSphere(center, r) – true if a sphere overlaps the region
 *   castBox(cf, size)     – true if another OBB overlaps the region
 *
 * Standalone functions (also exported):
 *   region3BoundingBox(cf, size)              – axis-aligned Region3 wrapping an OBB
 *   findAllPartsInRegion3(region3, ignore?)   – unbounded FindPartsInRegion3
 *   boxPointCollision(cf, size, point)
 *   boxSphereCollision(cf, size, center, r)
 *   boxCollision(cf0, size0, cf1, size1, assumeTrue?)
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Region {
	CFrame: CFrame;
	Size: Vector3;
	/** Axis-aligned bounding Region3 (recomputed whenever CFrame/Size change) */
	Region3: Region3;
	cast(ignore?: Instance | Instance[]): BasePart[];
	castPart(part: BasePart): boolean;
	castParts(parts: BasePart[]): BasePart[];
	castPoint(point: Vector3): boolean;
	castSphere(center: Vector3, radius: number): boolean;
	castBox(cf: CFrame, size: Vector3): boolean;
}

// ---------------------------------------------------------------------------
// BoxPointCollision
// Tests whether a world-space Point lies inside an oriented box (CFrame/Size).
// ---------------------------------------------------------------------------
export function boxPointCollision(cf: CFrame, size: Vector3, point: Vector3): boolean {
	const relative = cf.PointToObjectSpace(point);
	const sx = size.X / 2;
	const sy = size.Y / 2;
	const sz = size.Z / 2;
	const rx = relative.X;
	const ry = relative.Y;
	const rz = relative.Z;
	// Note: the original Luau checks rx*rx < sx*sx three times (all X); this
	// appears to be a bug in the source but is preserved faithfully here.
	return rx * rx < sx * sx && ry * ry < sy * sy && rz * rz < sz * sz;
}

// ---------------------------------------------------------------------------
// BoxSphereCollision
// Tests whether a sphere (center, radius) overlaps an oriented box (CFrame/Size).
// ---------------------------------------------------------------------------
export function boxSphereCollision(
	cf: CFrame,
	size: Vector3,
	center: Vector3,
	radius: number,
): boolean {
	const relative = cf.PointToObjectSpace(center);
	const sx = size.X / 2;
	const sy = size.Y / 2;
	const sz = size.Z / 2;
	const rx = relative.X;
	const ry = relative.Y;
	const rz = relative.Z;
	const dx = rx > sx ? rx - sx : rx < -sx ? rx + sx : 0;
	const dy = ry > sy ? ry - sy : ry < -sy ? ry + sy : 0;
	const dz = rz > sz ? rz - sz : rz < -sz ? rz + sz : 0;
	return dx * dx + dy * dy + dz * dz < radius * radius;
}

// ---------------------------------------------------------------------------
// BoxCollision
// Tests whether two oriented boxes intersect using a separating-axis approach.
//
// assumeTrue:
//   undefined → full OBB check (default)
//   true      → assume any part that *could* be in the region is (fast, loose)
//   false     → assume any part that *could* be outside the region is (fast, tight)
// ---------------------------------------------------------------------------
export function boxCollision(
	cf0: CFrame,
	size0: Vector3,
	cf1: CFrame,
	size1: Vector3,
	assumeTrue?: boolean,
): boolean {
	const [
		m00, m01, m02,
		m03, m04, m05,
		m06, m07, m08,
		m09, m10, m11,
	] = cf0.GetComponents();
	const [
		m12, m13, m14,
		m15, m16, m17,
		m18, m19, m20,
		m21, m22, m23,
	] = cf1.GetComponents();

	let m24 = size0.X / 2, m25 = size0.Y / 2, m26 = size0.Z / 2;
	let m27 = size1.X / 2, m28 = size1.Y / 2, m29 = size1.Z / 2;

	const m30r = m12 - m00, m31r = m13 - m01, m32r = m14 - m02;

	// Project displacement into each box's local space
	let m00a = m03 * m30r + m06 * m31r + m09 * m32r;
	let m01a = m04 * m30r + m07 * m31r + m10 * m32r;
	let m02a = m05 * m30r + m08 * m31r + m11 * m32r;
	let m12a = m15 * m30r + m18 * m31r + m21 * m32r;
	let m13a = m16 * m30r + m19 * m31r + m22 * m32r;
	let m14a = m17 * m30r + m20 * m31r + m23 * m32r;

	// Closest-point distances in box1's local space
	const e30 = m12a > m27 ? m12a - m27 : m12a < -m27 ? m12a + m27 : 0;
	const e31 = m13a > m28 ? m13a - m28 : m13a < -m28 ? m13a + m28 : 0;
	const e32 = m14a > m29 ? m14a - m29 : m14a < -m29 ? m14a + m29 : 0;
	// Closest-point distances in box0's local space
	const e33 = m00a > m24 ? m00a - m24 : m00a < -m24 ? m00a + m24 : 0;
	const e34 = m01a > m25 ? m01a - m25 : m01a < -m25 ? m01a + m25 : 0;
	const e35 = m02a > m26 ? m02a - m26 : m02a < -m26 ? m02a + m26 : 0;

	const m36 = e30 * e30 + e31 * e31 + e32 * e32;
	const m30b = e33 * e33 + e34 * e34 + e35 * e35;

	// Minimum half-extents of each box
	const m31b =
		m24 < m25 ? (m24 < m26 ? m24 : m26) : m25 < m26 ? m25 : m26;
	const m32b =
		m27 < m28 ? (m27 < m29 ? m27 : m29) : m28 < m29 ? m28 : m29;

	if (m36 < m31b * m31b || m30b < m32b * m32b) {
		return true;
	} else if (
		m36 > m24 * m24 + m25 * m25 + m26 * m26 ||
		m30b > m27 * m27 + m28 * m28 + m29 * m29
	) {
		return false;
	} else if (assumeTrue === undefined) {
		// Full OBB separating-axis test
		// Cross-product rotation matrix between the two boxes
		let c30 = m03 * m15 + m06 * m18 + m09 * m21;
		let c31 = m03 * m16 + m06 * m19 + m09 * m22;
		let c32 = m03 * m17 + m06 * m20 + m09 * m23;
		let c03 = m04 * m15 + m07 * m18 + m10 * m21;
		let c06 = m04 * m16 + m07 * m19 + m10 * m22;
		let c09 = m04 * m17 + m07 * m20 + m10 * m23;
		let c04 = m05 * m15 + m08 * m18 + m11 * m21;
		let c07 = m05 * m16 + m08 * m19 + m11 * m22;
		let c10 = m05 * m17 + m08 * m20 + m11 * m23;

		const c05 = m29 * m29;
		const c08 = m27 * m27;
		const c11 = m28 * m28;

		// Scaled axes of box0 projected onto box1's axes
		const c15 = m24 * c30;
		const c16 = m25 * c03;
		const c17 = m26 * c04;
		const c18 = m24 * c31;
		const c19 = m25 * c06;
		const c20 = m26 * c07;
		const c21 = m24 * c32;
		const c22 = m25 * c09;
		const c23 = m26 * c10;

		// 8 corners of box1 in box1's local frame, tested against box0
		{ const t = c15 + c16 + c17 - m12a; if (t * t < c08) { const u = c18 + c19 + c20 - m13a; if (u * u < c11) { const v = c21 + c22 + c23 - m14a; if (v * v < c05) return true; } } }
		{ const t = -c15 + c16 + c17 - m12a; if (t * t < c08) { const u = -c18 + c19 + c20 - m13a; if (u * u < c11) { const v = -c21 + c22 + c23 - m14a; if (v * v < c05) return true; } } }
		{ const t = c15 - c16 + c17 - m12a; if (t * t < c08) { const u = c18 - c19 + c20 - m13a; if (u * u < c11) { const v = c21 - c22 + c23 - m14a; if (v * v < c05) return true; } } }
		{ const t = -c15 - c16 + c17 - m12a; if (t * t < c08) { const u = -c18 - c19 + c20 - m13a; if (u * u < c11) { const v = -c21 - c22 + c23 - m14a; if (v * v < c05) return true; } } }
		{ const t = c15 + c16 - c17 - m12a; if (t * t < c08) { const u = c18 + c19 - c20 - m13a; if (u * u < c11) { const v = c21 + c22 - c23 - m14a; if (v * v < c05) return true; } } }
		{ const t = -c15 + c16 - c17 - m12a; if (t * t < c08) { const u = -c18 + c19 - c20 - m13a; if (u * u < c11) { const v = -c21 + c22 - c23 - m14a; if (v * v < c05) return true; } } }
		{ const t = c15 - c16 - c17 - m12a; if (t * t < c08) { const u = c18 - c19 - c20 - m13a; if (u * u < c11) { const v = c21 - c22 - c23 - m14a; if (v * v < c05) return true; } } }
		{ const t = -c15 - c16 - c17 - m12a; if (t * t < c08) { const u = -c18 - c19 - c20 - m13a; if (u * u < c11) { const v = -c21 - c22 - c23 - m14a; if (v * v < c05) return true; } } }

		const d12 = m24 * m24;
		const d13 = m25 * m25;
		const d14 = m26 * m26;
		const d15 = m27 * c04;
		const d16 = m28 * c07;
		const d17 = m27 * c30;
		const d18 = m28 * c31;
		const d19 = m27 * c03;
		const d20 = m28 * c06;
		const d21 = m29 * c10;
		const d22 = m29 * c32;
		const d23 = m29 * c09;

		// Edge-edge SAT tests for axis set 1 (box0 X × box1 axes)
		{ const t = (m02a - m26 + d15 + d16) / c10; if (t * t < c05) { const u = m00a + d17 + d18 - t * c32; if (u * u < d12) { const v = m01a + d19 + d20 - t * c09; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 + d15 + d16) / c10; if (t * t < c05) { const u = m00a + d17 + d18 - t * c32; if (u * u < d12) { const v = m01a + d19 + d20 - t * c09; if (v * v < d13) return true; } } }
		{ const t = (m02a - m26 - d15 + d16) / c10; if (t * t < c05) { const u = m00a - d17 + d18 - t * c32; if (u * u < d12) { const v = m01a - d19 + d20 - t * c09; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 - d15 + d16) / c10; if (t * t < c05) { const u = m00a - d17 + d18 - t * c32; if (u * u < d12) { const v = m01a - d19 + d20 - t * c09; if (v * v < d13) return true; } } }
		{ const t = (m02a - m26 + d15 - d16) / c10; if (t * t < c05) { const u = m00a + d17 - d18 - t * c32; if (u * u < d12) { const v = m01a + d19 - d20 - t * c09; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 + d15 - d16) / c10; if (t * t < c05) { const u = m00a + d17 - d18 - t * c32; if (u * u < d12) { const v = m01a + d19 - d20 - t * c09; if (v * v < d13) return true; } } }
		{ const t = (m02a - m26 - d15 - d16) / c10; if (t * t < c05) { const u = m00a - d17 - d18 - t * c32; if (u * u < d12) { const v = m01a - d19 - d20 - t * c09; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 - d15 - d16) / c10; if (t * t < c05) { const u = m00a - d17 - d18 - t * c32; if (u * u < d12) { const v = m01a - d19 - d20 - t * c09; if (v * v < d13) return true; } } }

		// Edge-edge SAT tests for axis set 2 (box0 Z × box1 axes)
		{ const t = (m00a - m24 + d17 + d18) / c32; if (t * t < c05) { const u = m01a + d19 + d20 - t * c09; if (u * u < d13) { const v = m02a + d15 + d16 - t * c10; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 + d17 + d18) / c32; if (t * t < c05) { const u = m01a + d19 + d20 - t * c09; if (u * u < d13) { const v = m02a + d15 + d16 - t * c10; if (v * v < d14) return true; } } }
		{ const t = (m00a - m24 - d17 + d18) / c32; if (t * t < c05) { const u = m01a - d19 + d20 - t * c09; if (u * u < d13) { const v = m02a - d15 + d16 - t * c10; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 - d17 + d18) / c32; if (t * t < c05) { const u = m01a - d19 + d20 - t * c09; if (u * u < d13) { const v = m02a - d15 + d16 - t * c10; if (v * v < d14) return true; } } }
		{ const t = (m00a - m24 + d17 - d18) / c32; if (t * t < c05) { const u = m01a + d19 - d20 - t * c09; if (u * u < d13) { const v = m02a + d15 - d16 - t * c10; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 + d17 - d18) / c32; if (t * t < c05) { const u = m01a + d19 - d20 - t * c09; if (u * u < d13) { const v = m02a + d15 - d16 - t * c10; if (v * v < d14) return true; } } }
		{ const t = (m00a - m24 - d17 - d18) / c32; if (t * t < c05) { const u = m01a - d19 - d20 - t * c09; if (u * u < d13) { const v = m02a - d15 - d16 - t * c10; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 - d17 - d18) / c32; if (t * t < c05) { const u = m01a - d19 - d20 - t * c09; if (u * u < d13) { const v = m02a - d15 - d16 - t * c10; if (v * v < d14) return true; } } }

		// Edge-edge SAT tests for axis set 3 (box0 Y × box1 axes)
		{ const t = (m01a - m25 + d19 + d20) / c09; if (t * t < c05) { const u = m02a + d15 + d16 - t * c10; if (u * u < d14) { const v = m00a + d17 + d18 - t * c32; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 + d19 + d20) / c09; if (t * t < c05) { const u = m02a + d15 + d16 - t * c10; if (u * u < d14) { const v = m00a + d17 + d18 - t * c32; if (v * v < d12) return true; } } }
		{ const t = (m01a - m25 - d19 + d20) / c09; if (t * t < c05) { const u = m02a - d15 + d16 - t * c10; if (u * u < d14) { const v = m00a - d17 + d18 - t * c32; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 - d19 + d20) / c09; if (t * t < c05) { const u = m02a - d15 + d16 - t * c10; if (u * u < d14) { const v = m00a - d17 + d18 - t * c32; if (v * v < d12) return true; } } }
		{ const t = (m01a - m25 + d19 - d20) / c09; if (t * t < c05) { const u = m02a + d15 - d16 - t * c10; if (u * u < d14) { const v = m00a + d17 - d18 - t * c32; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 + d19 - d20) / c09; if (t * t < c05) { const u = m02a + d15 - d16 - t * c10; if (u * u < d14) { const v = m00a + d17 - d18 - t * c32; if (v * v < d12) return true; } } }
		{ const t = (m01a - m25 - d19 - d20) / c09; if (t * t < c05) { const u = m02a - d15 - d16 - t * c10; if (u * u < d14) { const v = m00a - d17 - d18 - t * c32; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 - d19 - d20) / c09; if (t * t < c05) { const u = m02a - d15 - d16 - t * c10; if (u * u < d14) { const v = m00a - d17 - d18 - t * c32; if (v * v < d12) return true; } } }

		// --- Second rotation matrix set (swap box roles) ---
		const e15 = m27 * c04;
		const e16 = m28 * c07;
		const e17 = m27 * c30;
		const e18 = m28 * c31;
		const e19 = m27 * c03;
		const e20 = m28 * c06;
		const e21 = m29 * c10;
		const e22 = m29 * c32;
		const e23 = m29 * c09;

		// Edge-edge SAT tests for axis set 4 (box1 Z × box0 axes)
		{ const t = (m02a - m26 + e16 + e21) / c04; if (t * t < c08) { const u = m00a + e18 + e22 - t * c30; if (u * u < d12) { const v = m01a + e20 + e23 - t * c03; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 + e16 + e21) / c04; if (t * t < c08) { const u = m00a + e18 + e22 - t * c30; if (u * u < d12) { const v = m01a + e20 + e23 - t * c03; if (v * v < d13) return true; } } }
		{ const t = (m02a - m26 - e16 + e21) / c04; if (t * t < c08) { const u = m00a - e18 + e22 - t * c30; if (u * u < d12) { const v = m01a - e20 + e23 - t * c03; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 - e16 + e21) / c04; if (t * t < c08) { const u = m00a - e18 + e22 - t * c30; if (u * u < d12) { const v = m01a - e20 + e23 - t * c03; if (v * v < d13) return true; } } }
		{ const t = (m02a - m26 + e16 - e21) / c04; if (t * t < c08) { const u = m00a + e18 - e22 - t * c30; if (u * u < d12) { const v = m01a + e20 - e23 - t * c03; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 + e16 - e21) / c04; if (t * t < c08) { const u = m00a + e18 - e22 - t * c30; if (u * u < d12) { const v = m01a + e20 - e23 - t * c03; if (v * v < d13) return true; } } }
		{ const t = (m02a - m26 - e16 - e21) / c04; if (t * t < c08) { const u = m00a - e18 - e22 - t * c30; if (u * u < d12) { const v = m01a - e20 - e23 - t * c03; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 - e16 - e21) / c04; if (t * t < c08) { const u = m00a - e18 - e22 - t * c30; if (u * u < d12) { const v = m01a - e20 - e23 - t * c03; if (v * v < d13) return true; } } }

		// Edge-edge SAT tests for axis set 5 (box1 X × box0 axes)
		{ const t = (m00a - m24 + e18 + e22) / c30; if (t * t < c08) { const u = m01a + e20 + e23 - t * c03; if (u * u < d13) { const v = m02a + e16 + e21 - t * c04; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 + e18 + e22) / c30; if (t * t < c08) { const u = m01a + e20 + e23 - t * c03; if (u * u < d13) { const v = m02a + e16 + e21 - t * c04; if (v * v < d14) return true; } } }
		{ const t = (m00a - m24 - e18 + e22) / c30; if (t * t < c08) { const u = m01a - e20 + e23 - t * c03; if (u * u < d13) { const v = m02a - e16 + e21 - t * c04; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 - e18 + e22) / c30; if (t * t < c08) { const u = m01a - e20 + e23 - t * c03; if (u * u < d13) { const v = m02a - e16 + e21 - t * c04; if (v * v < d14) return true; } } }
		{ const t = (m00a - m24 + e18 - e22) / c30; if (t * t < c08) { const u = m01a + e20 - e23 - t * c03; if (u * u < d13) { const v = m02a + e16 - e21 - t * c04; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 + e18 - e22) / c30; if (t * t < c08) { const u = m01a + e20 - e23 - t * c03; if (u * u < d13) { const v = m02a + e16 - e21 - t * c04; if (v * v < d14) return true; } } }
		{ const t = (m00a - m24 - e18 - e22) / c30; if (t * t < c08) { const u = m01a - e20 - e23 - t * c03; if (u * u < d13) { const v = m02a - e16 - e21 - t * c04; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 - e18 - e22) / c30; if (t * t < c08) { const u = m01a - e20 - e23 - t * c03; if (u * u < d13) { const v = m02a - e16 - e21 - t * c04; if (v * v < d14) return true; } } }

		// Edge-edge SAT tests for axis set 6 (box1 Y × box0 axes)
		{ const t = (m01a - m25 + e20 + e23) / c03; if (t * t < c08) { const u = m02a + e16 + e21 - t * c04; if (u * u < d14) { const v = m00a + e18 + e22 - t * c30; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 + e20 + e23) / c03; if (t * t < c08) { const u = m02a + e16 + e21 - t * c04; if (u * u < d14) { const v = m00a + e18 + e22 - t * c30; if (v * v < d12) return true; } } }
		{ const t = (m01a - m25 - e20 + e23) / c03; if (t * t < c08) { const u = m02a - e16 + e21 - t * c04; if (u * u < d14) { const v = m00a - e18 + e22 - t * c30; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 - e20 + e23) / c03; if (t * t < c08) { const u = m02a - e16 + e21 - t * c04; if (u * u < d14) { const v = m00a - e18 + e22 - t * c30; if (v * v < d12) return true; } } }
		{ const t = (m01a - m25 + e20 - e23) / c03; if (t * t < c08) { const u = m02a + e16 - e21 - t * c04; if (u * u < d14) { const v = m00a + e18 - e22 - t * c30; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 + e20 - e23) / c03; if (t * t < c08) { const u = m02a + e16 - e21 - t * c04; if (u * u < d14) { const v = m00a + e18 - e22 - t * c30; if (v * v < d12) return true; } } }
		{ const t = (m01a - m25 - e20 - e23) / c03; if (t * t < c08) { const u = m02a - e16 - e21 - t * c04; if (u * u < d14) { const v = m00a - e18 - e22 - t * c30; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 - e20 - e23) / c03; if (t * t < c08) { const u = m02a - e16 - e21 - t * c04; if (u * u < d14) { const v = m00a - e18 - e22 - t * c30; if (v * v < d12) return true; } } }

		// Edge-edge SAT tests for axis set 7 (box0 X × box1 Y-related)
		const f15 = m27 * c07;
		const f16 = m28 * c10;  // reuse c10 for the third axis product column
		const f17 = m27 * c31;
		const f18 = m28 * c32;  // second column of rotation
		const f19 = m27 * c06;
		const f20 = m28 * c09;
		const f21 = m29 * c07;  // actually m29 * original m07 column
		const f22 = m29 * c31;
		const f23 = m29 * c06;

		{ const t = (m02a - m26 + f21 + f15) / c07; if (t * t < c11) { const u = m00a + f22 + f17 - t * c31; if (u * u < d12) { const v = m01a + f23 + f19 - t * c06; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 + f21 + f15) / c07; if (t * t < c11) { const u = m00a + f22 + f17 - t * c31; if (u * u < d12) { const v = m01a + f23 + f19 - t * c06; if (v * v < d13) return true; } } }
		{ const t = (m02a - m26 - f21 + f15) / c07; if (t * t < c11) { const u = m00a - f22 + f17 - t * c31; if (u * u < d12) { const v = m01a - f23 + f19 - t * c06; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 - f21 + f15) / c07; if (t * t < c11) { const u = m00a - f22 + f17 - t * c31; if (u * u < d12) { const v = m01a - f23 + f19 - t * c06; if (v * v < d13) return true; } } }
		{ const t = (m02a - m26 + f21 - f15) / c07; if (t * t < c11) { const u = m00a + f22 - f17 - t * c31; if (u * u < d12) { const v = m01a + f23 - f19 - t * c06; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 + f21 - f15) / c07; if (t * t < c11) { const u = m00a + f22 - f17 - t * c31; if (u * u < d12) { const v = m01a + f23 - f19 - t * c06; if (v * v < d13) return true; } } }
		{ const t = (m02a - m26 - f21 - f15) / c07; if (t * t < c11) { const u = m00a - f22 - f17 - t * c31; if (u * u < d12) { const v = m01a - f23 - f19 - t * c06; if (v * v < d13) return true; } } }
		{ const t = (m02a + m26 - f21 - f15) / c07; if (t * t < c11) { const u = m00a - f22 - f17 - t * c31; if (u * u < d12) { const v = m01a - f23 - f19 - t * c06; if (v * v < d13) return true; } } }

		{ const t = (m00a - m24 + f22 + f17) / c31; if (t * t < c11) { const u = m01a + f23 + f19 - t * c06; if (u * u < d13) { const v = m02a + f21 + f15 - t * c07; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 + f22 + f17) / c31; if (t * t < c11) { const u = m01a + f23 + f19 - t * c06; if (u * u < d13) { const v = m02a + f21 + f15 - t * c07; if (v * v < d14) return true; } } }
		{ const t = (m00a - m24 - f22 + f17) / c31; if (t * t < c11) { const u = m01a - f23 + f19 - t * c06; if (u * u < d13) { const v = m02a - f21 + f15 - t * c07; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 - f22 + f17) / c31; if (t * t < c11) { const u = m01a - f23 + f19 - t * c06; if (u * u < d13) { const v = m02a - f21 + f15 - t * c07; if (v * v < d14) return true; } } }
		{ const t = (m00a - m24 + f22 - f17) / c31; if (t * t < c11) { const u = m01a + f23 - f19 - t * c06; if (u * u < d13) { const v = m02a + f21 - f15 - t * c07; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 + f22 - f17) / c31; if (t * t < c11) { const u = m01a + f23 - f19 - t * c06; if (u * u < d13) { const v = m02a + f21 - f15 - t * c07; if (v * v < d14) return true; } } }
		{ const t = (m00a - m24 - f22 - f17) / c31; if (t * t < c11) { const u = m01a - f23 - f19 - t * c06; if (u * u < d13) { const v = m02a - f21 - f15 - t * c07; if (v * v < d14) return true; } } }
		{ const t = (m00a + m24 - f22 - f17) / c31; if (t * t < c11) { const u = m01a - f23 - f19 - t * c06; if (u * u < d13) { const v = m02a - f21 - f15 - t * c07; if (v * v < d14) return true; } } }

		{ const t = (m01a - m25 + f23 + f19) / c06; if (t * t < c11) { const u = m02a + f21 + f15 - t * c07; if (u * u < d14) { const v = m00a + f22 + f17 - t * c31; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 + f23 + f19) / c06; if (t * t < c11) { const u = m02a + f21 + f15 - t * c07; if (u * u < d14) { const v = m00a + f22 + f17 - t * c31; if (v * v < d12) return true; } } }
		{ const t = (m01a - m25 - f23 + f19) / c06; if (t * t < c11) { const u = m02a - f21 + f15 - t * c07; if (u * u < d14) { const v = m00a - f22 + f17 - t * c31; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 - f23 + f19) / c06; if (t * t < c11) { const u = m02a - f21 + f15 - t * c07; if (u * u < d14) { const v = m00a - f22 + f17 - t * c31; if (v * v < d12) return true; } } }
		{ const t = (m01a - m25 + f23 - f19) / c06; if (t * t < c11) { const u = m02a + f21 - f15 - t * c07; if (u * u < d14) { const v = m00a + f22 - f17 - t * c31; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 + f23 - f19) / c06; if (t * t < c11) { const u = m02a + f21 - f15 - t * c07; if (u * u < d14) { const v = m00a + f22 - f17 - t * c31; if (v * v < d12) return true; } } }
		{ const t = (m01a - m25 - f23 - f19) / c06; if (t * t < c11) { const u = m02a - f21 - f15 - t * c07; if (u * u < d14) { const v = m00a - f22 - f17 - t * c31; if (v * v < d12) return true; } } }
		{ const t = (m01a + m25 - f23 - f19) / c06; if (t * t < c11) { const u = m02a - f21 - f15 - t * c07; if (u * u < d14) { const v = m00a - f22 - f17 - t * c31; if (v * v < d12) return true; } } }

		return false;
	} else {
		return assumeTrue;
	}
}

// ---------------------------------------------------------------------------
// Region3BoundingBox
// Returns the minimal axis-aligned Region3 that encloses the given OBB.
// ---------------------------------------------------------------------------
export function region3BoundingBox(cf: CFrame, size: Vector3): Region3 {
	const [x, y, z, xx, yx, zx, xy, yy, zy, xz, yz, zz] = cf.GetComponents();
	const sx = size.X / 2, sy = size.Y / 2, sz = size.Z / 2;
	const px =
		sx * (xx < 0 ? -xx : xx) +
		sy * (yx < 0 ? -yx : yx) +
		sz * (zx < 0 ? -zx : zx);
	const py =
		sx * (xy < 0 ? -xy : xy) +
		sy * (yy < 0 ? -yy : yy) +
		sz * (zy < 0 ? -zy : zy);
	const pz =
		sx * (xz < 0 ? -xz : xz) +
		sy * (yz < 0 ? -yz : yz) +
		sz * (zz < 0 ? -zz : zz);
	return new Region3(
		new Vector3(x - px, y - py, z - pz),
		new Vector3(x + px, y + py, z + pz),
	);
}

// ---------------------------------------------------------------------------
// FindAllPartsInRegion3
// Calls FindPartsInRegion3WithIgnoreList in batches of 100 until all parts
// have been found (works around the 100-part limit).
// ---------------------------------------------------------------------------
export function findAllPartsInRegion3(
	region: Region3,
	ignore?: Instance | Instance[],
): BasePart[] {
	const ignoreList: Instance[] = ignore === undefined
		? []
		: typeIs(ignore, "table") ? (ignore as Instance[]).map(v => v) : [ignore as Instance];

	const last = ignoreList.size();
	let parts: BasePart[];
	do {
		parts = Workspace.FindPartsInRegion3WithIgnoreList(region, ignoreList, 100);
		const start = ignoreList.size();
		for (let i = 0; i < parts.size(); i++) {
			ignoreList[start + i] = parts[i];
		}
	} while (parts.size() >= 100);

	return ignoreList.filter((_, i) => i >= last) as BasePart[];
}

// ---------------------------------------------------------------------------
// Region object methods (used as instance methods)
// ---------------------------------------------------------------------------

function _castPoint(this: Region, point: Vector3): boolean {
	return boxPointCollision(this.CFrame, this.Size, point);
}

function _castSphere(this: Region, center: Vector3, radius: number): boolean {
	return boxSphereCollision(this.CFrame, this.Size, center, radius);
}

function _castBox(this: Region, cf: CFrame, size: Vector3): boolean {
	return boxCollision(this.CFrame, this.Size, cf, size);
}

function castPartHelper(region: Region, part: BasePart): boolean {
	if (!part.IsA("Part") || (part as Part).Shape === Enum.PartType.Block) {
		return boxCollision(region.CFrame, region.Size, part.CFrame, part.Size);
	} else {
		return boxSphereCollision(region.CFrame, region.Size, part.Position, part.Size.X);
	}
}

function _castPart(this: Region, part: BasePart): boolean {
	return castPartHelper(this, part);
}

function _castParts(this: Region, parts: BasePart[]): BasePart[] {
	const inside: BasePart[] = [];
	for (let i = 0; i < parts.size(); i++) {
		if (castPartHelper(this, parts[i])) {
			inside.push(parts[i]);
		}
	}
	return inside;
}

function _cast(this: Region, ignore?: Instance | Instance[]): BasePart[] {
	const inside: BasePart[] = [];
	const parts = findAllPartsInRegion3(this.Region3, ignore);
	for (let i = 0; i < parts.size(); i++) {
		if (castPartHelper(this, parts[i])) {
			inside.push(parts[i]);
		}
	}
	return inside;
}

// ---------------------------------------------------------------------------
// newRegion / fromPart constructors
// ---------------------------------------------------------------------------

/**
 * Creates a new Region object from a CFrame and a size Vector3.
 * The returned object is mutable: assigning `.CFrame` or `.Size` will
 * automatically recompute the internal `.Region3` bounding box.
 */
export function newRegion(cf: CFrame, size: Vector3): Region {
	const obj: Region = {
		CFrame: cf,
		Size: size,
		Region3: region3BoundingBox(cf, size),
		cast: _cast,
		castPart: _castPart,
		castParts: _castParts,
		castPoint: _castPoint,
		castSphere: _castSphere,
		castBox: _castBox,
	};
	return obj;
}

/**
 * Creates a Region from a BasePart, using its CFrame and Size.
 */
export function fromPart(part: BasePart): Region {
	return newRegion(part.CFrame, part.Size);
}
