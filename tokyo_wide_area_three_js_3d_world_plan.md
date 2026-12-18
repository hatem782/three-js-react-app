# Wide-Area Tokyo 3D World Plan (Three.js + Real-World Map Data)

## 1. Vision & Scope

This plan outlines how to build a **playable, real-world-inspired 3D environment covering as wide an area of Tokyo as possible in Three.js**, where a player can move around streets and blocks, collide with buildings and obstacles, and later add interactive elements (vehicles, doors, pickups, NPCs/traffic, missions).

Because Tokyo is vast and densely built, rendering the entire metropolitan area at full detail at once will overwhelm browser memory and frame rates. The architecture therefore relies on:
1. **Real-world geographic bounds & coordinate projection** (`lat`/`lon` to local `X/Z` meters).
2. **Spatial chunking / streaming** (loading and unloading city tiles/chunks around the player as they move).
3. **Low-poly / stylized batched geometry & instancing** for high FPS across wide areas.
4. **Separation of visual meshes, physics colliders, and gameplay interactables**.

---

## 2. Defining the Tokyo Coverage Area

### Choosing the Geographic Extent
* **Test Slice (Phase 1):** Start with a small rectangle or circle (e.g., `1 km × 1 km` or `600 m` radius around Shibuya `35.6595, 139.7004` or Shinjuku `35.6896, 139.7006`) to validate coordinate alignment, road generation, building extrusion, and player movement.
* **Wide Tokyo Area (Phase 2+):** Expand to a large bounding box or multi-district zone across central/greater Tokyo (for example, spanning Shibuya, Shinjuku, Minato, Chiyoda, Taito, or a wider metro bounding box), divided into **spatial chunks** (e.g., `250 m × 250 m` or `500 m × 500 m` grid cells).

### Area Definition Formats
* **Rectangle (Bounding Box):** `{ south, west, north, east }` in decimal degrees.
* **Circle (Center + Radius):** `{ center: { lat, lon }, radiusMeters }`, converted to an outer bounding box for querying and filtered by exact meter distance for circular boundaries.
* **World Origin:** Choose one fixed `(originLat, originLon)` as `(0, 0, 0)` in Three.js so chunk coordinates stay consistent across the entire map without shifting when chunks load or unload.

---

## 3. Data Sources & Wide-Area Pipeline

### Map & Terrain Data
* **OpenStreetMap (OSM) Data:** Extract `highway` ways (roads, avenues, alleys, bridges, pedestrian ways), `building` polygons (plus `building:levels` and `height` tags where available), `landuse` / `leisure` (parks, plazas), and `waterway` / `natural` (rivers, bays, canals).
* **Elevation Data (DEM):** Query terrain elevation samples across the area so roads, bridges, and buildings sit on realistic terrain height rather than a flat plane.

### Why Pre-Processing Matters for "As Wide As Possible"
Querying live public APIs for a huge Tokyo region at runtime is slow and prone to timeouts or rate limits. For wide coverage:
1. **Download / Extract Regional OSM Data:** Pull OSM data for your target Tokyo bounding box (or a pre-downloaded Tokyo/Kanto extract) and convert features to GeoJSON.
2. **Pre-Partition into Spatial Chunks (Build / Offline Step):** Split roads, buildings, parks, water, and elevation samples into grid chunks (e.g., `250 m` or `500 m` squares) saved as compact JSON/binary chunk files.
3. **Fallback Rules for Missing Tags:** Many buildings lack exact heights or roof types—assign deterministic or seeded heights based on `building:levels`, building footprint area, and district zone (tall towers near business hubs, mid/low-rise in residential blocks).

---

## 4. 3D Scene & Low-Poly Rendering Architecture (Three.js)

### Coordinate & Terrain Alignment
* Project `(lat, lon)` to `(x, z)` in meters relative to `originLat, originLon`.
* Sample terrain height `y` at key points so ground surfaces, roads, and building bases align cleanly.

### Low-Poly / Stylized Visual Strategy
* **Extruded Buildings:** Build low-poly building volumes from OSM footprints with clean wall/roof materials, subtle color palettes (concrete, glass, warm/cool urban tones), and optional rooftop details.
* **Road & Sidewalk Ribbons:** Generate road strips from OSM `highway` linestrings with width based on road classification (`motorway`, `primary`, `secondary`, `residential`, `footway`), slightly raised above terrain to prevent z-fighting.
* **Props via Instancing:** Use `THREE.InstancedMesh` for repeated low-poly elements (street trees, streetlights, utility poles, vending machines, barriers, parked cars) so thousands of instances render in minimal draw calls.

### Performance Guardrails for Wide Areas
* **Chunk Streaming (`Active Radius`):** Keep chunks within a `loadRadius` active and dispose/hide chunks beyond an `unloadRadius` as the player moves.
* **Geometry Merging & LOD:** Merge static geometries per chunk/material where possible, and use simpler geometry or lower detail at greater distances.
* **Zero Per-Frame Allocations:** Reuse `Vector3`, `Matrix4`, `Quaternion`, and `Raycaster` instances outside `requestAnimationFrame`.

---

## 5. Physics, Colliders & Player Movement

### Separating Visuals from Colliders
* **Visual Meshes:** Styled/low-poly meshes (`castShadow`, `receiveShadow` tuned for performance).
* **Physics Colliders:** Clean static colliders for building footprints/volumes, terrain/ground height, and major obstacles using a physics engine (such as **Rapier** `@dimforge/rapier3d-compat`) or spatial collision checks.

### Player Controller
* **Movement:** Smooth character movement (`WASD` / `ZQSD`, sprint, jump/camera-relative steering) on top of ground/terrain height with wall sliding along building colliders.
* **Camera:** Third-person follow camera (or toggleable first-person/orbit view) with simple collision/clipping avoidance so the camera doesn't get stuck inside walls.

---

## 6. Adding Interactables & Gameplay Systems Later

Once the wide navigable city and colliders are working, layer gameplay systems cleanly on top of the chunked world:
* **Interactable Registry:** Tag interactive entities (doors, entry markers, vehicles, pickups, terminals, landmarks) with world position, type, and state.
* **Detection & Action:** Use proximity triggers or `THREE.Raycaster` interaction prompts (`E` / click) to open doors, enter/drive vehicles, collect items, or trigger events at real Tokyo locations.
* **Traffic & Pedestrians (Optional Later Phase):** Derive road graph nodes/edges from OSM `highway` data to route AI vehicles and sidewalk waypoints.

---

## 7. Phased Implementation Roadmap

### Phase 1: Single-Area Proof of Concept (Small Tokyo Box/Circle)
* Pick a small Tokyo rectangle or circle (e.g., around Shibuya or Shinjuku).
* Convert `lat/lon` to local `(x, z)` meters and extrude basic low-poly buildings + roads.
* Add a movable player with basic building/ground collision.

### Phase 2: Chunked Data Pipeline
* Partition the map into `250 m`–`500 m` chunks with pre-processed road, building, and elevation data.
* Implement dynamic chunk loading/unloading around the player's position.

### Phase 3: Expanding Across Wide Tokyo
* Expand the bounding box across larger sections of Tokyo in batches.
* Profile FPS, memory, and chunk load times; add `InstancedMesh` props and LOD/culling optimizations.

### Phase 4: Interactables & Sandbox Mechanics
* Add doors, vehicles, pickups, and raycast/proximity interaction mechanics.
* Layer in optional traffic paths, landmarks/waypoints, and save/teleport bookmarks across Tokyo districts.

---

## 8. Key Risks & Mitigations

* **Dense Data Size in Tokyo:** Tokyo has massive building and road density; mitigate via offline chunking, simplified low-poly extrusion, instancing, and bounded active chunk radius.
* **Messy / Incomplete OSM Polygons:** Some polygons self-intersect or lack heights; validate/clean rings before extrusion and apply fallback height rules.
* **Frame Drops During Chunk Loads:** Spread chunk mesh/collider creation across frames or build data off the main thread where feasible so movement stays smooth.