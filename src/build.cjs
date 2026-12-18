const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),img=f=>'data:image/png;base64,'+fs.readFileSync(f+'.png').toString('base64')
const data={raw:read('course'),models:JSON.parse(read('models.json')),hero:img('radio'),shots:Array.from({length:24},(_,i)=>img('0'+(1+Math.floor(i/3))+i%3))}
fs.writeFileSync('data.js','export const {raw,models,hero,shots}='+JSON.stringify(data))
const js=require('esbuild').buildSync({entryPoints:['app.jsx'],bundle:true,write:false,minify:true,define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text
fs.writeFileSync('../docs/index.html','<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Форма — Blender 5.3</title><style>'+read('style.css')+'</style><div id="app"></div><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></html>')

