# A small proof that Blender works on this Mac with no window and nothing to connect.
#   /Applications/Blender.app/Contents/MacOS/Blender --background --python blender-test.py -- out.glb
# Five round shapes melt into one smooth body, a skeleton of four bones is tied to it, it crouches, pushes off and
# lands in five key poses, and all of it is written to one small file. It only shows the way. It isn't a gull.
import bpy, sys, time
t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene; scene.render.fps = 30

# one body: round shapes that melt together, so there are no loose pieces and no seams
melt = bpy.data.metaballs.new('melt'); ob = bpy.data.objects.new('melt', melt); scene.collection.objects.link(ob)
melt.resolution = melt.render_resolution = .06
for co, r in [((0, 0, .6), .5), ((-.35, 0, 1.0), .3), ((.35, 0, .55), .35), ((0, .12, .15), .1), ((0, -.12, .15), .1)]:
    e = melt.elements.new(); e.co = co; e.radius = r
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.convert(target='MESH'); body = bpy.context.object

# a skeleton, tied to the body by itself
arm = bpy.data.armatures.new('bones'); rig = bpy.data.objects.new('bones', arm); scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
for name, head, tail in [('spine', (0, 0, .4), (0, 0, .8)), ('head', (-.1, 0, .8), (-.5, 0, 1.1)), ('legL', (0, .12, .4), (0, .12, 0)), ('legR', (0, -.12, .4), (0, -.12, 0))]:
    b = arm.edit_bones.new(name); b.head = head; b.tail = tail
arm.edit_bones['head'].parent = arm.edit_bones['spine']
bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.select_all(action='DESELECT')
body.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')

# movement: stand, crouch, push off, in the air, land. Each bone gets its own pose, so the body changes shape
for frame, spine, head in [(1, 0, 0), (6, -.16, -.25), (9, .22, .3), (14, .3, .1), (20, 0, 0)]:
    s, h = rig.pose.bones['spine'], rig.pose.bones['head']
    s.location = (0, spine, 0); s.keyframe_insert('location', frame=frame)
    h.rotation_mode = 'XYZ'; h.rotation_euler = (head, 0, 0); h.keyframe_insert('rotation_euler', frame=frame)
scene.frame_end = 20

bpy.ops.export_scene.gltf(filepath=sys.argv[-1], export_format='GLB', export_animations=True)
print('RESULT', bpy.app.version_string, '| corners', len(body.data.vertices), '| tied to a bone', sum(1 for v in body.data.vertices if v.groups), '| seconds', round(time.time() - t0, 2))
