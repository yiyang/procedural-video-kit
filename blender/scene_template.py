"""Blender backend template — real light, real material, off-line render.

Status: EXPERIMENTAL. Written for Blender 3.6+/4.x but not exercised in this
repository's CI (no Blender binary there). Treat it as a worked starting point:
copy this file next to your timeline.json, edit `build_scene` / `animate`,
then render.

    blender -b blender/scene_template.py -o //frames/f#### -F PNG -x 1

Frames land as frames/f0001.png … ; feed them to `pvk compose --pattern
"f%04d.png" --start 1`.

Design rule that matters more than any setting: `animate(t)` must be a pure
function of t, exactly like the web backends. No accumulation, no
"move a bit from last frame" — otherwise a re-render of one shot drifts.
"""

import json
import math
import os

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
TIMELINE = json.load(open(os.path.join(HERE, "timeline.json"), encoding="utf-8"))
FPS = TIMELINE.get("fps", 24)
TOTAL = TIMELINE["total"]
WIDTH, HEIGHT = 1080, 1920


# --------------------------------------------------------------------- scene
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup_render():
    sc = bpy.context.scene
    # CYCLES on CPU is the safe default: EEVEE needs a GPU context that plain
    # `blender -b` does not always have.
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = 32
    sc.cycles.use_denoising = True
    sc.render.resolution_x = WIDTH
    sc.render.resolution_y = HEIGHT
    sc.render.resolution_percentage = 100
    sc.render.fps = FPS
    sc.render.film_transparent = False
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.frame_start = 1
    sc.frame_end = int(round(TOTAL * FPS))


def setup_world(color=(0.04, 0.045, 0.05, 1.0)):
    world = bpy.data.worlds.new("W")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = color
    bg.inputs[1].default_value = 1.0


def setup_camera():
    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 60
    cam = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = Vector((0, -9, 0))
    cam.rotation_euler = (math.radians(90), 0, 0)
    bpy.context.scene.camera = cam
    return cam


def add_area(name, loc, rot, size=6, energy=400, color=(1, 1, 1)):
    data = bpy.data.lights.new(name, "AREA")
    data.size = size
    data.energy = energy
    data.color = color
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(loc)
    obj.rotation_euler = rot
    return obj


def build_scene():
    """Your geometry goes here. Keep it parametric so animate() can drive it."""
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -1.2))
    floor = bpy.context.object
    mat = bpy.data.materials.new("floor")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.9, 0.87, 0.8, 1)
    bsdf.inputs["Roughness"].default_value = 0.7
    floor.data.materials.append(mat)
    return floor


# ------------------------------------------------------------------- animate
def animate(t):
    """Pure function of t (seconds). Read TIMELINE for exact cue times.

    Example: turn a caption card's rotation while its line is being spoken.
    """
    cam = bpy.context.scene.camera
    # a slow, always-moving camera so no shot is a dead still
    cam.location.x = 0.6 * math.sin(t * 0.18)
    cam.location.z = 0.15 * math.sin(t * 0.25)
    cam.rotation_euler = (math.radians(90), 0, math.radians(1.2 * math.sin(t * 0.12)))


def main():
    reset()
    setup_render()
    setup_world()
    setup_camera()
    add_area("key", (-4, -5, 4), (math.radians(60), 0, math.radians(-35)), energy=500)
    add_area("fill", (5, -3, 1), (math.radians(75), 0, math.radians(50)), energy=180,
             color=(0.75, 0.82, 1.0))
    add_area("rim", (0, 4, 3), (math.radians(-60), 0, 0), energy=260, color=(1.0, 0.9, 0.8))
    build_scene()

    sc = bpy.context.scene
    for f in range(sc.frame_start, sc.frame_end + 1):
        t = (f - 1) / FPS
        animate(t)
        sc.frame_set(f)
        bpy.ops.render.render(write_still=True)
        if f % 48 == 0:
            print(f"  frame {f}/{sc.frame_end}", flush=True)


if __name__ == "__main__":
    main()
