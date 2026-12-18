import bpy,addon_utils,zipfile,pathlib,hashlib,datetime,shutil
from pathlib import Path
if bpy.app.version[:2]!=(5,3):raise RuntimeError("Requires Blender 5.3.x")
root=Path(__file__).resolve().parent
p=bpy.context.preferences
base=next(Path(r.directory) for r in p.extensions.repos if r.module=='user_default')
config=Path(bpy.utils.user_resource('CONFIG',create=True))
backup=config.parent/'studio-backups'/datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')
backup.mkdir(parents=True)
for fn in ['userpref.blend','startup.blend']:
 if (config/fn).is_file():shutil.copy2(config/fn,backup/fn)
packages={}
for line in (root/'sha256.txt').read_text('utf-8-sig').splitlines():
 digest,name=line.split()
 z=root/'Addons'/name
 if hashlib.sha256(z.read_bytes()).hexdigest()!=digest.lower():raise ValueError(name)
 packages[name.split('-')[0]]=z
for k,z in packages.items():
 dest=base/k
 if dest.exists():
  if dest.is_symlink() or dest.resolve().parent!=base.resolve():raise ValueError(k)
  mod='bl_ext.user_default.'+k
  if addon_utils.check(mod)[1]:addon_utils.disable(mod,default_set=True)
  shutil.move(str(dest),str(backup/k))
 zipfile.ZipFile(z).extractall(dest)
 if k=='node_preview':
  f=dest/'props.py'
  lines=f.read_text('utf8').splitlines()
  for i,a,b in [(70,'True','False'),(90,'"128"','"64"'),(125,'False','True')]:
   assert a in lines[i-1]
   lines[i-1]=lines[i-1].replace(a,b)
  f.write_text('# Local Studio preset changes: all eligible nodes, geometry on, 64px.\n'+'\n'.join(lines)+'\n','utf8')
bpy.utils.refresh_script_paths()
bpy.ops.preferences.addon_refresh()
for name in ['node_wrangler','rigify','pose_library']+['bl_ext.user_default.'+k for k in packages]:
 if not addon_utils.check(name)[1] and not addon_utils.enable(name,default_set=True,persistent=True):raise RuntimeError(name)
p.inputs.use_rotate_around_active=True
p.inputs.use_zoom_to_mouse=True
p.inputs.use_emulate_numpad=False
p.edit.undo_steps=max(64,p.edit.undo_steps)
p.filepaths.use_auto_save_temporary_files=True
p.filepaths.auto_save_time=2
p.filepaths.save_version=max(2,p.filepaths.save_version)
cp=p.addons['cycles'].preferences
cp.refresh_devices()
gpu=False
for kind in ('OPTIX','CUDA','HIP','ONEAPI','METAL'):
 if any(d.type==kind for d in cp.devices):
  try:cp.compute_device_type=kind
  except TypeError:continue
  for d in cp.devices:d.use=d.type==kind
  gpu=True
  break
print('Studio:',cp.compute_device_type if gpu else 'CPU',backup)
if not (config/'startup.blend').exists():
 s=bpy.context.scene
 s.render.engine='CYCLES'
 s.cycles.device='GPU' if gpu else 'CPU'
 s.cycles.samples=128
 s.cycles.preview_samples=24
 s.cycles.use_adaptive_sampling=True
 s.cycles.adaptive_threshold=.025
 s.cycles.use_denoising=True
 s.cycles.use_preview_denoising=True
 s.render.fps=24
 assert 'FINISHED' in bpy.ops.wm.save_homefile()
assert 'FINISHED' in bpy.ops.wm.save_userpref()
