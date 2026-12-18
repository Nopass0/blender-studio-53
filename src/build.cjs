const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),img=f=>{fs.copyFileSync(f+'.png','../docs/art/'+f+'.png');return 'art/'+f+'.png'}
const data={graphs:JSON.parse(read("graphs.json")),raw:read('course'),models:[...JSON.parse(read('models.json')),...JSON.parse(read('extra.json'))],steps:read('steps').trim().split(/\r?\n/),more:read('more').trim().split(/\r?\n/),tasks:JSON.parse(read('tasks.json')),hero:img('radio'),shots:Array.from({length:42},(_,i)=>img(String(1+Math.floor(i/3)).padStart(2,'0')+i%3))}
fs.writeFileSync('data.js','export const {raw,models,hero,shots,steps,more,tasks,graphs}='+JSON.stringify(data))
const js=require('esbuild').buildSync({entryPoints:['app.jsx'],bundle:true,write:false,minify:true,define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text
fs.writeFileSync('../docs/index.html','<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Контур · Мастерская 3D-художника</title><style>'+read('style.css')+read('rev.css')+read('layout.css')+'</style><div id="app"></div><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></html>')



require('esbuild').buildSync({entryPoints:['view.js'],bundle:true,minify:true,define:{LOW_DATA:JSON.stringify(fs.readFileSync('low.glb').toString('base64')),GLB_DATA:JSON.stringify(fs.readFileSync('lux.glb').toString('base64'))},outfile:'../docs/art/scene.js'})


