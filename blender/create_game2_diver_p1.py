# game2 P1 - 3D Pixel Art Diver Generator
# Run in Blender 4.x: Scripting > Open > Run Script.
# Creates a stylized low-poly diver, simple bone rig, three actions, and exports GLB.
import bpy, math, os
from mathutils import Vector

# ---------- CONFIG ----------
OUT_DIR = bpy.path.abspath("//game2_p1_export")
GLB_NAME = "game2_diver_p1.glb"
os.makedirs(OUT_DIR, exist_ok=True)

# ---------- RESET ----------
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.materials, bpy.data.actions):
    pass

# ---------- MATERIALS ----------
def mat(name, color, roughness=1.0, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    bs = m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = (*color, 1)
    bs.inputs["Roughness"].default_value = roughness
    bs.inputs["Metallic"].default_value = metallic
    return m

yellow = mat("PIXEL_Suit_Yellow", (0.95, 0.62, 0.12))
yellow_light = mat("PIXEL_Suit_Highlight", (1.0, 0.78, 0.28))
dark = mat("PIXEL_Neoprene_Dark", (0.08, 0.16, 0.22))
teal = mat("PIXEL_Oxygen_Teal", (0.04, 0.48, 0.48))
orange = mat("PIXEL_Fins_Orange", (0.95, 0.23, 0.07))
skin = mat("PIXEL_Face_Warm", (0.72, 0.43, 0.28))
hair = mat("PIXEL_Hair_Dark", (0.12, 0.075, 0.055))
white = mat("PIXEL_Eye_White", (0.95, 0.92, 0.78))
black = mat("PIXEL_Eye_Black", (0.025, 0.035, 0.04))
glass = mat("PIXEL_Helmet_Rim", (0.18, 0.55, 0.67), 0.25, 0.25)

# ---------- GEOMETRY HELPERS ----------
def cube_obj(name, loc, scale, material, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.dimensions = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if material: o.data.materials.append(material)
    if bevel:
        mod = o.modifiers.new("Tiny_pixel_edges", "BEVEL")
        mod.width = bevel
        mod.segments = 1
        o.modifiers.new("Weighted_normals", "WEIGHTED_NORMAL")
    return o

def ico_obj(name, loc, scale, material, subdivisions=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdivisions, radius=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    if material: o.data.materials.append(material)
    return o

def parent_to_bone(obj, bone_name):
    obj.parent = rig
    obj.parent_type = 'BONE'
    obj.parent_bone = bone_name
    obj.matrix_parent_inverse = rig.matrix_world.inverted()

# Character faces -Y; front view from Y=-8, Z-up. Approx height 3 Blender units.
# Build parts before rig, then bone-parent rigid low-poly pieces.
parts = []
parts.append(("Pelvis", cube_obj("Pelvis", (0,0,1.02), (0.72,0.42,0.38), dark, .04), "root"))
parts.append(("Torso", cube_obj("Suit_Torso", (0,0,1.52), (0.92,0.50,0.86), yellow, .06), "spine"))
parts.append(("ChestPanel", cube_obj("Chest_Panel", (0,-0.265,1.55), (0.43,0.045,0.35), yellow_light, .015), "spine"))
parts.append(("Belt", cube_obj("Belt", (0,-0.01,1.13), (0.78,0.48,0.13), dark, .015), "root"))
parts.append(("Backpack", cube_obj("Oxygen_Tank", (0,0.38,1.55), (0.52,0.40,0.92), teal, .07), "spine"))
parts.append(("TankCap", cube_obj("Tank_Cap", (0,0.38,2.04), (0.28,0.28,0.12), orange, .02), "spine"))

# Head and helmet: visible stylized face; helmet rim approximated by faceted torus-like ring.
parts.append(("Head", ico_obj("Head", (0,-0.02,2.30), (0.47,0.43,0.48), skin, 2), "head"))
parts.append(("Hair", ico_obj("Hair_Cap", (0,0.015,2.60), (0.49,0.44,0.24), hair, 1), "head"))
parts.append(("HairFringe", cube_obj("Hair_Fringe", (0,-0.405,2.49), (0.52,0.10,0.16), hair, .015), "head"))
for side, x in (("L",-0.16),("R",0.16)):
    parts.append((f"EyeWhite_{side}", ico_obj(f"EyeWhite_{side}", (x,-0.414,2.32), (0.085,0.045,0.11), white, 2), "head"))
    parts.append((f"Pupil_{side}", ico_obj(f"Pupil_{side}", (x,-0.455,2.315), (0.037,0.025,0.065), black, 1), "head"))
# Helmet rim as faceted torus, front-facing ellipse.
bpy.ops.mesh.primitive_torus_add(major_radius=0.57, minor_radius=0.045, major_segments=12, minor_segments=4,
                                location=(0,-0.02,2.30), rotation=(math.pi/2,0,0))
helmet = bpy.context.object
helmet.name = "Helmet_Rim_Faceted"
helmet.scale = (1.0, 0.93, 1.0)
helmet.data.materials.append(glass)
parts.append(("HelmetRim", helmet, "head"))

# Arms and legs; separate rigid segments for simple readable pixel animation.
for side, s in (("L",-1),("R",1)):
    parts.append((f"UpperArm_{side}", cube_obj(f"UpperArm_{side}", (s*0.59,0,1.67), (0.28,0.34,0.52), yellow, .04), f"upper_arm.{side}"))
    parts.append((f"Forearm_{side}", cube_obj(f"Forearm_{side}", (s*0.68,-0.015,1.28), (0.25,0.31,0.42), yellow_light, .035), f"forearm.{side}"))
    parts.append((f"Glove_{side}", ico_obj(f"Glove_{side}", (s*0.68,-0.02,1.03), (0.17,0.18,0.16), dark, 1), f"hand.{side}"))
    parts.append((f"Thigh_{side}", cube_obj(f"Thigh_{side}", (s*0.22,0,0.79), (0.28,0.34,0.42), yellow, .035), f"thigh.{side}"))
    parts.append((f"Shin_{side}", cube_obj(f"Shin_{side}", (s*0.22,0,0.43), (0.25,0.31,0.34), dark, .025), f"shin.{side}"))
    parts.append((f"Boot_{side}", cube_obj(f"Boot_{side}", (s*0.22,-0.08,0.22), (0.32,0.46,0.18), orange, .025), f"foot.{side}"))
    parts.append((f"Fin_{side}", cube_obj(f"Fin_{side}", (s*0.22,-0.31,0.12), (0.38,0.66,0.10), orange, .015), f"foot.{side}"))

# ---------- ARMATURE ----------
bpy.ops.object.armature_add(enter_editmode=True, location=(0,0,0))
rig = bpy.context.object
rig.name = "Diver_Rig"
arm = rig.data
arm.name = "Diver_Armature"
eb = arm.edit_bones
eb.remove(eb[0])

def bone(name, head, tail, parent=None):
    b = eb.new(name)
    b.head = head
    b.tail = tail
    if parent: b.parent = eb[parent]
    return b

bone("root", (0,0,0.9), (0,0,1.1))
bone("spine", (0,0,1.1), (0,0,1.85), "root")
bone("head", (0,0,1.85), (0,0,2.55), "spine")
for side,s in (("L",-1),("R",1)):
    bone(f"upper_arm.{side}", (s*.42,0,1.75), (s*.62,0,1.42), "spine")
    bone(f"forearm.{side}", (s*.62,0,1.42), (s*.68,0,1.12), f"upper_arm.{side}")
    bone(f"hand.{side}", (s*.68,0,1.12), (s*.68,0,.98), f"forearm.{side}")
    bone(f"thigh.{side}", (s*.2,0,1.0), (s*.22,0,.62), "root")
    bone(f"shin.{side}", (s*.22,0,.62), (s*.22,0,.3), f"thigh.{side}")
    bone(f"foot.{side}", (s*.22,0,.3), (s*.22,-.35,.12), f"shin.{side}")
bpy.ops.object.mode_set(mode='OBJECT')

for _, obj, bname in parts:
    parent_to_bone(obj, bname)

# Add a small emissive-looking status light on tank.
lamp = ico_obj("Tank_Status_Light", (0.29,0.17,1.72), (0.055,0.04,0.055), yellow_light, 1)
parent_to_bone(lamp, "spine")

# ---------- ANIMATION ----------
def animate_action(name, frames):
    bpy.context.view_layer.objects.active = rig
    rig.animation_data_create()
    action = bpy.data.actions.new(name)
    rig.animation_data.action = action
    pose = rig.pose.bones
    for frame, values in frames:
        for bone_name, rot in values.items():
            pb = pose[bone_name]
            pb.rotation_mode = 'XYZ'
            pb.rotation_euler = rot
            pb.keyframe_insert(data_path="rotation_euler", frame=frame, group=bone_name)
    action.use_fake_user = True
    return action

# Small looping motions suitable for a side-view swim game.
idle = animate_action("Diver_Idle_Loop", [
    (1, {"spine":(0,0,0), "head":(0,0,0), "upper_arm.L":(0,0,0), "upper_arm.R":(0,0,0)}),
    (12,{"spine":(0.035,0,0), "head":(-0.02,0,0)}),
    (24,{"spine":(0,0,0), "head":(0,0,0), "upper_arm.L":(0,0,0), "upper_arm.R":(0,0,0)}),
])
swim = animate_action("Diver_Swim_Loop", [
    (1, {"upper_arm.L":(-0.55,0,0.25), "upper_arm.R":(0.55,0,-0.25), "thigh.L":(0.65,0,0), "thigh.R":(-0.65,0,0)}),
    (7, {"upper_arm.L":(0.35,0,-0.2), "upper_arm.R":(-0.35,0,0.2), "thigh.L":(-0.55,0,0), "thigh.R":(0.55,0,0)}),
    (13,{"upper_arm.L":(-0.55,0,0.25), "upper_arm.R":(0.55,0,-0.25), "thigh.L":(0.65,0,0), "thigh.R":(-0.65,0,0)}),
])
collect = animate_action("Diver_Collect", [
    (1, {"spine":(0,0,0), "upper_arm.R":(0,0,-0.15), "forearm.R":(0,0,0)}),
    (8, {"spine":(-0.12,0,0), "upper_arm.R":(-0.75,0,-0.35), "forearm.R":(-0.45,0,0)}),
    (16,{"spine":(0,0,0), "upper_arm.R":(0,0,-0.15), "forearm.R":(0,0,0)}),
])

# Put all actions on NLA tracks so the glTF exporter can include each clip.
rig.animation_data.action = None
for action in (idle, swim, collect):
    track = rig.animation_data.nla_tracks.new()
    track.name = action.name
    strip = track.strips.new(action.name, int(action.frame_range[0]), action)
    strip.name = action.name
    strip.blend_type = 'REPLACE'
scene = bpy.context.scene
scene.frame_start = 1
scene.frame_end = 24
scene.render.engine = 'BLENDER_EEVEE_NEXT' if hasattr(bpy.types, "EEVEE_NEXT") else 'BLENDER_EEVEE'
scene.render.resolution_x = 1024
scene.render.resolution_y = 1024
scene.render.resolution_percentage = 100

# Simple camera and lights for a useful preview render.
bpy.ops.object.light_add(type='AREA', location=(3,-5,6))
key = bpy.context.object
key.name = "Preview_Key_Light"
key.data.energy = 450
key.data.shape = 'DISK'
key.data.size = 5
bpy.ops.object.camera_add(location=(0,-8,1.45), rotation=(math.radians(90),0,0))
cam = bpy.context.object
cam.name = "Preview_Camera"
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 4.0
scene.camera = cam
scene.world.color = (0.025,0.08,0.12)

# Save native project and export model.
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
bpy.context.view_layer.objects.active = rig
blend_path = os.path.join(OUT_DIR, "game2_diver_p1.blend")
bpy.ops.wm.save_as_mainfile(filepath=blend_path)

# Export selected rig and all parented meshes, including actions.
bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.context.scene.objects:
    if obj == rig or obj.parent == rig:
        obj.select_set(True)
bpy.context.view_layer.objects.active = rig
glb_path = os.path.join(OUT_DIR, GLB_NAME)
bpy.ops.export_scene.gltf(filepath=glb_path, export_format='GLB',
                          use_selection=True, export_animations=True, export_skins=True,
                          export_nla_strips=True, export_apply=False)
print("P1 Diver generated:", blend_path, glb_path)
