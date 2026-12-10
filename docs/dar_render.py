# Dar Iraq: geometry-preserving architectural visualization, Blender 3.6+
# All source coordinates are centimetres, converted exactly to metres.
import bpy, json, math, sys, pathlib, hashlib, zipfile
from mathutils import Vector

args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
if len(args)!=2: raise SystemExit('Usage: blender -b --python dar_render.py -- job.json output_dir')
job=json.loads(pathlib.Path(args[0]).read_text(encoding='utf-8'))
out=pathlib.Path(args[1]).resolve();out.mkdir(parents=True,exist_ok=True)
assert job['schema']=='dar-iraq-render-1' and job['units']=='cm'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=job['quality']['samples'];scene.cycles.use_denoising=True
scene.cycles.max_bounces=8
scene.render.resolution_x=job['quality']['width'];scene.render.resolution_y=job['quality']['height'];scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.film_transparent=False
scene.view_settings.view_transform='AgX' if 'AgX' in [x.identifier for x in scene.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
# Make a material per role/colour. Textures are procedural, no external dependencies.
cache={}
def rgb(hex):
    c=[int(hex[i:i+2],16)/255 for i in (1,3,5)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
def material(name,color):
    k=(name,color)
    if k in cache:return cache[k]
    m=bpy.data.materials.new(name+' '+color);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');c=rgb(color);p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=.68
    if name in ('window','rail','glass'):
        p.inputs['Roughness'].default_value=.19;p.inputs['Metallic'].default_value=.36
        # Opaque reflective glazing: no invented interior behind facade-only geometry.
    elif name in ('dark','gate','door'):
        p.inputs['Metallic'].default_value=.45;p.inputs['Roughness'].default_value=.32
    else:
        tex=n.new('ShaderNodeTexCoord');noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=7 if name=='wood' else 14;noise.inputs['Detail'].default_value=4
        l.new(tex.outputs['Object'],noise.inputs['Vector'])
        ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.2;ramp.color_ramp.elements[0].color=(*(v*.68 for v in c),1);ramp.color_ramp.elements[1].position=.8;ramp.color_ramp.elements[1].color=(*(min(1,v*1.19) for v in c),1)
        l.new(noise.outputs['Fac'],ramp.inputs['Fac']);l.new(ramp.outputs['Color'],p.inputs['Base Color'])
        bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.20;bump.inputs['Distance'].default_value=.012;l.new(noise.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
        if name in ('travertine','porcelain','granite','wood'):
            # World-aligned material patterns: stone courses or vertical timber grain.
            wave=n.new('ShaderNodeTexWave');wave.wave_type='BANDS';wave.bands_direction='X' if name=='wood' else 'Z';wave.inputs['Scale'].default_value=22 if name=='wood' else 2.0;wave.inputs['Distortion'].default_value=4 if name=='wood' else 6;wave.inputs['Detail Scale'].default_value=1.8;l.new(tex.outputs['Object'],wave.inputs['Vector']);l.new(wave.outputs['Color'],bump.inputs['Height'])
    cache[k]=m;return m

mesh_collection=bpy.data.collections.new('DAR | exact facade geometry');scene.collection.children.link(mesh_collection)
for a in job['solids']:
    # Preserve every vertex including open frames and screen voids. Weld identical vertices only.
    vertices=[];index={};faces=[]
    for tri in a['triangles']:
        f=[]
        for v in tri:
            key=tuple(v)
            if key not in index:index[key]=len(vertices);vertices.append(tuple(x/100 for x in key))
            f.append(index[key])
        if len(set(f))==3:faces.append(f)
    mesh=bpy.data.meshes.new(a['id']);mesh.from_pydata(vertices,[],faces);mesh.update()
    ob=bpy.data.objects.new(a['id'],mesh);mesh_collection.objects.link(ob);ob.data.materials.append(material(a['material'],a['color']))
    ob['source_id']=a['id'];ob['role']=a['kind']
    # Recalculate winding only; no vertex displacement or geometric edits.
    import bmesh
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()

W=job['width']/100; H=max(v[2] for s in job['solids'] for t in s['triangles'] for v in t)/100
# All context is separate; no changes to the facade model.
context=bpy.data.collections.new('Presentation context (not construction geometry)');scene.collection.children.link(context)
def cube(name,center,dimensions,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=center);o=bpy.context.object;o.name=name;o.dimensions=dimensions;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
    for col in list(o.users_collection):col.objects.unlink(o)
    context.objects.link(o);return o
cube('Street asphalt',(W/2,-5,-.15),(max(50,W*5),8,.2),material('asphalt','#4b4d50'))
cube('Sidewalk',(W/2,-.95,-.08),(max(50,W*5),1.9,.16),material('concrete','#aaa69d'))
cube('Site ground',(W/2,job['length']/200,-.12),(max(50,W*5),job['length']/100+2,.20),material('concrete','#9b9285'))
# Slight perspective from street, with no change to geometry or openings.
bpy.ops.object.camera_add(location=(W*.5,-max(W,H)*2.05,H*.48));cam=bpy.context.object;cam.name='Street camera';scene.camera=cam;cam.data.lens=52;cam.data.clip_end=300;target=Vector((W*.5,0,H*.49));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
# Fit all original facade vertices into the camera with safe margins.
from bpy_extras.object_utils import world_to_camera_view
for _ in range(12):
    bpy.context.view_layer.update();points=[world_to_camera_view(scene,cam,Vector(tuple(x/100 for x in v))) for s in job['solids'] for t in s['triangles'] for v in t]
    if min(p.x for p in points)>=.07 and max(p.x for p in points)<=.93 and min(p.y for p in points)>=.09 and max(p.y for p in points)<=.94:break
    cam.location.y*=1.15;cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
world=bpy.data.worlds.new('Architectural sky');scene.world=world;world.use_nodes=True;wn=world.node_tree.nodes;wl=world.node_tree.links;bg=wn.get('Background');sky=wn.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.sun_elevation=math.radians(38);sky.sun_rotation=math.radians(235);wl.new(sky.outputs['Color'],bg.inputs['Color']);bg.inputs['Strength'].default_value=.35
bpy.ops.object.light_add(type='SUN',location=(-W,-5,H+4));sun=bpy.context.object;sun.rotation_euler=(math.radians(29),math.radians(-32),math.radians(-26));sun.data.energy=2;sun.data.angle=math.radians(8)
lamps=[]
for i,a in enumerate(job['lights']['points']):
    bpy.ops.object.light_add(type='POINT',location=(a['x']/100,a['y']/100,a['z']/100));o=bpy.context.object;o.name='Facade lamp '+str(i+1);o.data.energy=100*a['power'];o.data.shadow_soft_size=.10;o.data.color=(1,.69,.39) if job['lights']['temperature']<=3000 else (1,.86,.69) if job['lights']['temperature']<=4000 else (.86,.94,1);o.hide_render=True;lamps.append(o)
# Save editable project plus day and dusk images, all with identical source vertices.
scene.render.filepath=str(out/'facade-day.png');bpy.ops.render.render(write_still=True)
sun.data.energy=.15;sky.sun_elevation=math.radians(3);bg.inputs['Strength'].default_value=.12
for o in lamps:o.hide_render=False
for m in cache.values():
    if m.name.startswith('window '):
        p=m.node_tree.nodes.get('Principled BSDF');e=p.inputs.get('Emission Color') or p.inputs.get('Emission');e.default_value=(.8,.46,.18,1)
        if p.inputs.get('Emission Strength'):p.inputs['Emission Strength'].default_value=.2
scene.render.filepath=str(out/'facade-dusk.png');bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'facade.blend'))
# Drawings are exported by the app from the exact same source, not extracted from images.
for name,content in job['drawings'].items():
    if pathlib.Path(name).name!=name or not name.endswith(('.svg','.dxf','.csv','.json')):raise ValueError('Invalid drawing name')
    (out/name).write_text(content,encoding='utf-8')
(out/'render-job.json').write_text(json.dumps(job,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
(out/'README.txt').write_text('Dar Iraq: same facade mesh for both images. Context only is added. Drawing dimensions are from the app. Not a structural or fabrication drawing. Procedural materials; no AI geometry changes.',encoding='utf-8')
with zipfile.ZipFile(out.parent/'dar-iraq-render-result.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted(out.iterdir()):
        if p.is_file():z.write(p,p.name)
print('DAR_RENDER_COMPLETE',len(job['solids']))
