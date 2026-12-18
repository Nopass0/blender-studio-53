import React,{useState as state,useRef,useEffect} from 'react'
import{createRoot}from'react-dom/client'
import {raw,models,hero,shots,steps,more,tasks,graphs} from './data'
let lessons=[],groups=[],g=-1
for(let line of raw.trim().split(/\r?\n/)){
 if(line.startsWith('#')){groups.push(line.slice(1));g++;continue}
 let [title,time,idea,steps,error,goal,q,a,b]=line.split('|')
 lessons.push({title,time:+time,idea,steps:steps.split('~'),error,goal,q,a,b,g,id:lessons.length})
}
lessons.forEach((l,i)=>l.cards=steps[i].split('|').map((v,j)=>{let [t,r,result,img]=v.split('>');return {t,r,result,img,action:l.steps[j]}}))
for(let line of more){
 if(line.startsWith('#')){groups.push(line.slice(1));g++;continue}
 let [title,time,idea,...parts]=line.split('|'),[q,a,b]=parts.splice(3),cards=parts.map(x=>{let [img,t,action,result]=x.split('~');return {img,t,action,result,r:img==='L'?'Solstice.blend → Outliner':img==='U'?'Калькулятор ассета':img==='G'?'Geometry Nodes → New':img==='O'?'Compositing → Combine Color':img==='style'?'Сравнение стилей':img==='normal'||img==='checker'?'UV-Bake.blend → Shading':img.startsWith('S')?'Patterns.blend → Shading':img==='15'?'UV Editing → UV Editor':img.startsWith('M')?'Мастерская → '+models[+img.slice(1)].title:img.startsWith('A')?'Атлас → выбери ракурс':'Рисование → кисть и цвет'}})
 lessons.push({title,time:+time,idea,cards,goal:cards[2].result,q,a,b,g,id:lessons.length})
}
const N=lessons.length,pad=i=>String(i+1).padStart(2,'0'),key='studio-course-53-v1',day=86400000,repo='https://github.com/Nopass0/blender-studio-53',tabs=['Маршрут','Урок','Модели','Рисование','Тренажёр','Справочник','Атлас']
const resources=[
['Руководство Blender 5.3','https://docs.blender.org/manual/en/5.3/'],['Руководство на русском','https://docs.blender.org/manual/ru/latest/'],['Каталог расширений','https://extensions.blender.org/add-ons/'],['Node Preview','https://extensions.blender.org/add-ons/node-preview/'],['Geometry Nodes · Viewer','https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/output/viewer.html'],['Бесплатные HDRI и текстуры · Poly Haven','https://polyhaven.com/'],['Материалы CC0 · ambientCG','https://ambientcg.com/'],['Бесплатные уроки рисования · Drawabox','https://drawabox.com/lesson/1'],['Жест и наброски · Line of Action','https://line-of-action.com/'],['Анимация · Blender Studio','https://studio.blender.org/training/animation-fundamentals/'],['Документация Substance','https://helpx.adobe.com/substance-3d.html'],['Бесплатная живопись · Krita','https://krita.org/']]
function read(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
function App(){
 const [mini,F]=state(()=>localStorage.mini==='1'),[dark,D]=state(()=>localStorage.theme!=='light'),[model,Model]=state(0),[guide,Guide]=state(0),[art,Art]=state(0)
 const [db,set]=state(read),[tab,T]=state(0),[menu,M]=state(false),[search,S]=state(''),[warn,W]=state(false)
 const id=db.id||0,l=lessons[id],done=lessons.filter(x=>db['d'+x.id]).length,due=lessons.filter(x=>db['d'+x.id]?.at<=Date.now())
 function save(v){set(v);try{localStorage.setItem(key,JSON.stringify(v));W(false)}catch{W(true)}}
 function put(v){save({...db,...v})}
 function go(t,i){if(tab===3&&t!==3&&window.formaDirty&&!confirm('Уйти с холста? Несохранённые штрихи будут потеряны.'))return;window.formaDirty=false;if(i!=null)put({id:i});T(t);M(false);S('');window.scrollTo(0,0)}
 function mark(i){put({['d'+i]:db['d'+i]?null:{n:0,at:Date.now()+day}})}
 function row(x){return <button className={'row '+(id===x.id?'current':'')} key={x.id} onClick={()=>go(1,x.id)}><em>{db['d'+x.id]?'✓':pad(x.id)}</em><strong>{x.title}</strong><small>{x.time} мин</small><span>↗</span></button>}
 return <div className={(dark?"dark ":"")+(mini?"mini ":"")+(tab===3?"drawing":"")}><aside className={menu?'open':''}><button className="brand" title="Свернуть или раскрыть меню" onClick={()=>{F(!mini);localStorage.mini=mini?'0':'1'}}><svg width="31" height="34" viewBox="0 0 32 36" fill="none"><path fill="#ed985f" d="M2 8L16 0L30 8L16 16Z"/><path fill="currentColor" d="M2 12L14 19V35L2 28ZM18 19L30 12V19L18 26Z"/></svg><strong>Контур</strong><span>‹</span></button><div className="meter"><small>ПРОЙДЕНО　{done} / {N}</small><h2>{Math.round(done/N*100)}%</h2><progress value={done} max={N}/></div>
 {[0,1,2,6,3,4,5].map(i=><button key={i} className={'nav '+(i===tab?'active':'')} title={tabs[i]} onClick={()=>go(i)}><svg viewBox="0 0 24 24"><path d={['M3 4H10V11H3ZM14 4H21V11H14ZM3 15H10V21H3ZM14 15H21V21H14Z','M12 6L3 4V18L12 20L21 18V4L12 6V20','M12 2L22 8V17L12 22L2 17V8ZM2 8L12 13L22 8M12 13V22','M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10','M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12M7 12A5 5 0 1 0 17 12A5 5 0 1 0 7 12M12 12L21 3','M4 3H20V21H4ZM8 3V21M11 8H16','M8 3H16L20 9L16 19L12 22L8 19L4 9ZM4 9H20M12 3V22M8 19L12 15L16 19'][i]}/></svg><span>{tabs[i]}{i===4&&due.length?' · '+due.length:''}</span></button>)}
 <button className="theme" onClick={()=>{D(!dark);localStorage.theme=dark?'light':'dark'}}>{dark?'☀':'◐'} <span>{dark?'Светлая':'Тёмная'} тема</span></button>
 <div className="bottom"><a href={repo} target="_blank">GitHub ↗</a><p>Прогресс в этом браузере</p><a download="forma.json" href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(db))}>Экспорт</a>　<label>Импорт<input hidden type="file" accept=".json" onChange={async e=>{try{const x=JSON.parse(await e.target.files[0].text());if(!x||typeof x!='object'||Array.isArray(x)||!lessons[x.id??0]||Object.entries(x).some(([k,v])=>!(/^(id|[dncp]\d+|s\d+-\d+|m\d+-\d+)$/.test(k))||(k.startsWith('n')&&typeof v!='string')))throw 0;if(confirm('Заменить текущий прогресс данными из файла?'))save(x)}catch{alert('Проверь файл прогресса')}}}/></label></div></aside>
 <main><header><button className="mobile" onClick={()=>M(!menu)}>☰</button><span>СТУДИЯ　 /　 {tabs[tab]}</span>{tab!==3&&<input placeholder="Поиск по урокам…" value={search} onChange={e=>S(e.target.value)}/>}</header>
 {warn&&<p>Браузер не сохранил изменения. Экспортируй прогресс в файл.</p>}
 {search?<><h2>Результаты</h2>{lessons.filter(x=>JSON.stringify(x).toLowerCase().includes(search.toLowerCase())).map(row)}<button onClick={()=>S('')}>Закрыть поиск</button></>:tab===0?<><section className="cover"><div className="intro"><small>ПРАКТИЧЕСКИЙ КУРС　 /　 BLENDER 5.3</small><h1>Мастерская<br/><em>3D-художника</em></h1><p>Изучи форму, материалы и движение. Собери первый игровой предмет и создай собственного персонажа.</p><div className="actions"><button className="cta" onClick={()=>go(1,id)}>{db.id!=null?'Продолжить':'Начать обучение'}　→</button><button onClick={()=>go(1,59)}>Урок о фонаре</button></div></div><Viewer/></section>
 <div className="stats">{[[N,'уроков'],['27','новых сцен'],['08','моделей атласа'],['06','узоров']].map(([v,t])=><div key={t}><b>{v}</b><small>{t}</small></div>)}</div>
 <div className="shortcuts">{[['Рисунок','brush',30],['Персонаж','style',58],['UV и игры','checker',45],['Узоры','s4',52]].map(([t,img,i])=><button key={t} onClick={()=>go(1,i)}><img src={'art/'+img+'.png'}/><b>{t} ↗</b></button>)}</div>
 <details><summary>Как учиться и не терять прогресс</summary><p>Начни с уроков 1–3. Параллельно проходи рисунок 31–37 по 15 минут в день. После корпуса собери клавишу, кейс и камеру. Перед скульптом пройди атлас 38–41. Далее собери фэнтези-пропсы 42–45. Для игры пройди 46–52, схемы материалов 53–57. Сравни техники кисти и стили 58–59. Итоговое задание — фонарь 60. Не спеши к следующему шагу, пока не повторишь текущий без подсказки.</p><p>На 90 минут возьми 10 минут повторения, 15 рисунка, 55 практики и 10 на сравнение. После отметки урока возвращайся в «Тренажёр» через 1, 3, 7 и 14 дней. Экспорт в левом меню сохраняет заметки и прогресс. Рисунки сохраняй отдельно.</p></details>
 {groups.map((t,i)=><details className="module" key={t} open={l.g===i}><summary><i>{pad(i)}</i>{t}<small>{lessons.filter(x=>x.g===i&&db['d'+x.id]).length} / {lessons.filter(x=>x.g===i).length}</small></summary>{lessons.filter(x=>x.g===i).map(row)}</details>)}</>:tab===1?<Lesson key={id} {...{l,id,go,db,put,mark,Model,Art,Guide}}/>:tab===2?<Lab db={db} put={put} initial={model}/>:tab===3?<Draw initial={guide}/>:tab===4?<Train due={due} db={db} put={put}/>:tab===6?<Atlas initial={art}/>:<><h1>Справочник</h1><p>На новом ПК установи Blender 5.3.x, закрой его, <a href={repo+'/archive/refs/heads/main.zip'}>скачай комплект</a>, распакуй и запусти Install.cmd. Подробности и откат в README.</p><p>На ПК без нампада — N → Studio. Показать всё — Home. Вернуть скрытое — Alt H. Поиск команд — F3. Сохранить — Ctrl S. Восстановление — File → Recover → Auto Save.</p>{resources.map(([t,u])=><a className="row" key={u} href={u} target="_blank">{t} ↗</a>)}<p>Курс и все задания доступны бесплатно. У сторонних площадок встречаются платные разделы. Локальный файл и сайт хранят прогресс отдельно. Для переноса используй экспорт и импорт.</p></>}
 </main></div>
}
function Quiz({l,onAnswer}){
 let [r,R]=state(''),[flip]=state(()=>Math.random()>.5)
 return <div className="quiz"><b>{l.q}</b><div className="actions">{(flip?[l.a,l.b]:[l.b,l.a]).map(x=><button key={x} onClick={()=>{R(x);onAnswer?.(x===l.a)}}>{x}</button>)}</div>{r&&<p>{r===l.a?'Верно. Теперь воспроизведи действие по памяти.':'Пока мимо. Вернись к примеру и попробуй снова.'}</p>}</div>
}
function Train({due,db,put}){
 let [i,I]=state(0),[points,P]=state(0),[seen,H]=state(0),[msg,A]=state(''),[mode,B]=state(false)
 let pool=mode?due:lessons,l=pool[i%pool.length]
 return <><small>АКТИВНОЕ ВОСПРОИЗВЕДЕНИЕ</small><h1>Спринт памяти</h1><div className="actions"><button onClick={()=>{B(false);I(0)}}>Все темы</button><button onClick={()=>{B(true);I(0)}}>На сегодня · {due.length}</button></div><p>Счёт {points} / {seen}　{msg}</p>{l?<Quiz key={mode+'-'+seen} l={l} onAnswer={ok=>{H(seen+1);P(points+Number(ok));A(ok?'Верно!':'Ответ — '+l.a);if(mode){let n=ok?Math.min(3,db['d'+l.id].n+1):0;put({['d'+l.id]:{n,at:Date.now()+[1,3,7,14][n]*day}})}else I(i+7)}}/>:<p>На сегодня всё. Отмечай пройденные уроки, чтобы начать интервальные повторения.</p>}<h2>Календарь повторений</h2>{lessons.filter(x=>db['d'+x.id]).map(x=><p key={x.id}>{new Date(db['d'+x.id].at).toLocaleDateString('ru')}　{x.title}</p>)}<Keys/></>
}
function Keys(){
 let seq=[['Экструзия','E'],['Внутренняя рамка','I'],['Вращение','R'],['Сдвиг','G'],['Масштаб','S'],['Боковая панель','N'],['Заполнить','F'],['Скрыть','H']], [i,I]=state(0),[m,M]=state('')
 return <><h2>Мышечная память</h2><p>Серия {i} / 8</p>{i===8?<button onClick={()=>I(0)}>Ещё круг</button>:<div className="quiz"><b>{seq[i][0]}</b><div className="actions">{'EFGHINRS'.split('').map(k=><button key={k} onClick={()=>{let ok=k===seq[i][1];M(ok?'✓':'Подумай ещё');I(ok?i+1:i)}}>{k}</button>)}</div>{m}</div>}</>
}
function Lab({db,put,initial}){
 let [i,I]=state(initial),[j,J]=state(0),m=models[i],k='m'+i+'-'+j
 return <><small>ПРАКТИКА　 /　 3 ЭТАПА</small><h1>Мастерская</h1><div className="actions">{[['Solstice','Фонарь · финал'],['Solstice-Low','Фонарь Low'],['Geometry','Геоноды'],['UV-Bake','UV и запекание'],['Patterns','6 материалов']].map(([f,n])=><a className="download" key={f} href={'Guides/'+f+'.blend'} download>↓ {n}</a>)}</div><div className="actions">{models.map((x,n)=><button key={n} className={n===i?'cta':''} onClick={()=>{I(n);J(0)}}>{pad(n)} {x.title}</button>)}</div>
 <section className="lab"><img src={shots[i*3+j]} alt={m.title}/><div><small>{pad(i)}　/　ЭТАЛОН</small><h2>{m.title}</h2><p>{m.task}</p><a download href={'Guides/'+m.name+'.blend'}>↓ Скачать .blend</a></div></section>
 <div className="actions">{['Массы','Конструкция','Акценты'].map((s,n)=><button key={s} className={n===j?'cta':''} onClick={()=>J(n)}>{db['m'+i+'-'+n]?'✓ ':''}{pad(n)} {s}</button>)}</div>
 <p>В файле есть иллюстрация справа. Если она обрезана, наведи на неё и нажми Home. Shift F11 над 3D-видом → выбери текст «ПРАКТИКА» в заголовке. Shift F5 вернёт вид. Автопроверка для моделей 01–08 — N → Studio → Практикум. Выбери модель и номер этапа. Имена деталей должны совпадать с таблицей. Проверяются положение, размеры, поворот, масштаб и ширина фаски. Мяч проверяй на кадре 1.</p><p>В эталоне выключи глаз у следующих коллекций в Outliner. Для тренировки внутри файла выбери «Моя работа». Для автопроверки по именам открой отдельный файл File → New → General, A → X → Delete, иначе проверка найдёт объекты образца. Начни с масс и добавляй детали, сохраняя предыдущие. Числа по порядку X, Y, Z. Десятичный разделитель — точка.</p>
 <div className="note">{tasks[i][j]}</div>{m.parts.filter(a=>a[0]===j+1).map(([n,t,type,xyz,size,mat,r,rot,rz,ry])=><details key={t}><summary>{t}　·　{type}　 /　{mat}</summary><p>Shift A → Mesh → {type}.{type==='Cylinder'?' F9 → Vertices 48.':''} F2 → {t}. Нажми N → Item. При нулевом вращении задай Dimensions <b>{size.join(' × ')}</b>. Ctrl A → Scale. Задай Location <b>{xyz.join(' / ')}</b>. {rot?'R → X → '+rot+' → Enter.':''} {rz?'R → Z → '+rz.toFixed(3)+' → Enter.':''} {ry?'R → Y → '+ry.toFixed(3)+' → Enter.':''}</p><p>{r?'Добавь Bevel шириной '+Number(r.toFixed(4))+' и Segments 4, затем Weighted Normal.':'Правый клик → Shade Smooth.'} Material Properties → New → Viewport Display → Color. Цвет {({Ink:'графит',Orange:i>7?'золото':'оранжевый',Ivory:'слоновая кость',Mint:'мята',Clay:i>7?'бордовый':'глина'})[mat]}. В настройках Solid выбери Color → Material. Для рендера задай также Base Color.</p></details>)}
 {j===2&&m.keys&&<><p>На каждом кадре поставь X = −2 + 4 × (кадр − 1) / 47, Y = 0. Вставляй I над Location и Scale. Пробел для просмотра. Центр Z и масштаб из таблицы.</p>{m.keys.map(([t,z,h])=><div className="row" key={t}>Кадр {t}　 Z {z}　 Scale {(h**-.5).toFixed(3)} / {(h**-.5).toFixed(3)} / {h}</div>)}</>}
 <p>Сверь силуэт спереди и сбоку. Встань в тот же ракурс и проверь зазоры, число деталей и ширину фасок. Спрячь таблицу и собери вариацию.</p><button className="cta" onClick={()=>put({[k]:!db[k]})}>{db[k]?'✓ Этап проверен':'Отметить самопроверку'}</button><p><a href="Relay.blend" download>Девятый проект · рация Relay ↓</a></p></>
}
const atlas=['Плоскости головы','Череп','Скульпт','Стилизованная голова','Кисть','Стопа','Скелет','Голова для анимации']
const jobs=['Отметь перелом от лба к виску. Зарисуй лицо 12 прямыми отрезками, затем добавь только одну тень.','Сравни надбровье, края глазницы и угол челюсти. Перенеси эти три ориентира на портрет.','Сделай копию. В Sculpt Mode используй Grab большим радиусом. Измени профиль носа и проверь, что глазница осталась на месте.','Сравни с реалистичной головой. Измерь ширину глаза в долях лица, затем перенеси пропорцию на карандашный эскиз.','Сравни длину ладони и среднего пальца. Проведи линию оснований четырёх пальцев. Проверь изгиб со стороны мизинца.','Поставь линию пола. Отметь точки под пяткой и основанием большого пальца. Свяжи их дугой.','Найди ключицы, локтевой отросток, верх таза и колено. Нарисуй позу за 40 секунд, используя только оси костей.','В Blender включи накладки Shift Alt Z, если они скрыты. Выдели голову и Tab → 2. Alt клик по ребру века. Проследи петлю вокруг глаза и сравни с губами.']
function Atlas({initial}){
 let [i,I]=state(initial),[j,J]=state(1)
 return <><small>BLENDER STUDIO · HUMAN BASE MESHES 1.4.1</small><h1>Анатомический атлас</h1><div className="actions">{atlas.map((x,n)=><button className={n===i?'cta':''} key={x} onClick={()=>I(n)}>{x}</button>)}</div>
 <section className="lab"><img src={'art/a'+i+j+'.png'}/><div><h2>{atlas[i]}</h2><p>{jobs[i]}</p><a download href={'Guides/Study'+i+'.blend'}>↓ Открыть модель .blend</a></div></section>
 <div className="actions">{['Спереди','Три четверти','Профиль'].map((x,n)=><button className={j===n?'cta':''} key={x} onClick={()=>J(n)}>{x}</button>)}</div>
 <p>Учебные копии сеток из <a href="https://download.blender.org/demo/asset-bundles/human-base-meshes/">открытого набора Blender Studio и сообщества</a> · CC0. В файлах оставлены отдельные формы без исходной оснастки. Вращай вид средней кнопкой мыши. Для показа сетки включи Overlays и перейди в Edit Mode.</p></>
}
function Palette(){
 let [h,H]=state(28),[s,S]=state(78),[v,V]=state(55),[gray,G]=state(false)
 return <div className="quiz"><div style={{display:'flex',filter:gray?'grayscale(1)':''}}>{[0,30,180].map(n=><div key={n} style={{background:'hsl('+(+h+n)%360+' '+s+'% '+v+'%)',width:'33.33%',height:110}}/>)}</div><p>Основной {h}°　 Соседний {(+h+30)%360}°　 Контраст {(+h+180)%360}°</p>{[['Оттенок',h,H,360],['Насыщенность',s,S,100],['Светлота',v,V,100]].map(([t,x,f,max])=><label key={t}>{t} <input type="range" value={x} max={max} onChange={e=>f(+e.target.value)}/> {x}　</label>)}<button onClick={()=>G(!gray)}>{gray?'Вернуть цвет':'Без цвета'}</button></div>
}
const hot=[
[48,43,'3D Viewport · работай над кубом'],[75,28,'Панель Item · поля трансформации'],[45,26,'Выбрана верхняя грань'],[45,26,'Внутренняя рамка'],[46,22,'Выдавленная площадка'],[93,43,'Настройки Bevel'],[92,66,'Настройки массива'],[45,38,'Проволочный резак'],[90,43,'Параметры Cycles'],[91,39,'Параметры вывода'],[30,42,'Входы Principled BSDF'],[40,40,'Instance on Points'],[42,45,'Кривые значений'],[42,57,'Кость в Edit Mode'],[39,91,'Полка кистей'],[40,48,'UV-острова']]
function Example({code,j}){
 let [zoom,Z]=state(false),[side,U]=state(1)
 if(code==='style')return <Style/>
 if(code==='U')return <Budget/>
 if(code==='L')return <><Viewer/><a href="Guides/Solstice.blend" download>↓ Фонарь «Солнцестояние»</a>　<a download href="Guides/Solstice-Low.blend">↓ Low · 1 244 трис</a></>
 if(code==='O'||code==='G')return <Graph code={code}/>
 if(code.startsWith('S'))return <><img className="ball" alt="Образец материала" src={'art/s'+code[1]+'.png'}/><Graph code={code}/></>
 if(code==='C')return <Palette/>
 if(code==='W'||code==='B')return <svg viewBox="0 0 600 230" className="diagram"><path stroke="#8394a4" d="M10 190H590"/>{code==='B'?<><path d="M30 20 Q90 28 160 178 Q250 -75 350 178 Q423 35 466 178 Q510 124 540 178" fill="none" stroke="#ff995c" strokeWidth="3"/>{[[30,20,1],[160,178,12],[253,52,21],[350,178,29],[420,116,35],[466,178,40]].map(([x,y,t])=><g key={t}><circle cx={x} cy={y} r="10" fill="#ffb068"/><text x={x-9} y="214" fill="currentColor">{t}</text></g>)}</>:['Контакт','Низ','Проход','Верх','Смена'].map((t,i)=><g key={t} transform={'translate('+(60+i*119)+' 0)'}><g stroke={i===j?'#ff935a':'currentColor'} fill="none" strokeLinecap="round" strokeWidth="6"><circle cy={32+[0,11,2,-6,0][i]} r="13"/><path d={'M0 '+(47+[0,11,2,-6,0][i])+'V'+[110,121,112,104,110][i]+['L-38 188M0 110L44 186','L28 154L22 188M0 121L-12 172L-44 165','L4 188M0 112L23 148L-13 158','L-12 188M0 104L34 144L25 170','L-44 186M0 110L38 188'][i]}/></g><text textAnchor="middle" y="215" fill="currentColor">{t}</text></g>)}</svg>
 let ui=/^\d+$/.test(code),a=code[0]==='A',m=code[0]==='M',d=code[0]==='D'
 let src=ui?'art/ui'+code+'.png':a?'art/a'+code.slice(1)+side+'.png':m?shots[+code.slice(1)*3+Math.min(2,j)]:code==='R'?hero:'art/'+code+'.png'
 return <><button className={'picture '+(zoom?'zoom':'')} onClick={()=>Z(!zoom)} title="Увеличить или закрыть">{d?<svg viewBox="0 0 600 430"><path d={paths[+code.slice(1)]} fill="none" stroke="#579bea" strokeWidth="3"/></svg>:<div className="shot"><img alt={ui?'Ориентир в Blender 5.3':'Визуальный пример'} src={src}/>{ui&&<span className="pin" style={{left:hot[code][0]+"%",top:hot[code][1]+"%"}}/>}</div>}<span>{zoom?'×':'⤢'}</span></button>
 {a&&<div className="actions">{['Фас','¾','Профиль'].map((x,n)=><button key={x} onClick={()=>U(n)} className={side===n?'cta':''}>{x}</button>)}</div>}
 <small>{ui?'Blender 5.3 · '+hot[code][2]:d?'Схема для обводки':a?'Blender Studio · CC0':m||code==='R'?'Эталон модели':['normal','checker'].includes(code)?'Cycles · учебное запекание':'Иллюстрация · создана с помощью ИИ'}</small></>
}
const videos=[['ILqOWe3zAbk','Blender · Навигация'],['7bHleRTEmZ0','Blender · Моделирование'],['Y7M-B6xnaEM','Blender · UV'],['RRilLLyyn1Y','Blender · Шейдинг'],['TAGWu08oWAM','Julien Kaspar · Скульпт'],['PHR7T9N_jAY','Proko · Объём лица'],['n9iqa_uC9NQ','Proko · Свет и тень'],['haa7n3UGyDc','Alan Becker · Сжатие и растяжение']]
function Lesson({l,id,go,db,put,mark,Model,Art,Guide}){
 let [j,J]=state(()=>Math.min(l.cards.length-1,Number(sessionStorage.getItem("lesson-"+id))||0)),[video,V]=state(false),c=l.cards[j],k='s'+id+'-'+j,code=c.img
 let [vid,name]=videos[id===8?2:[0,1,3,5,4,7,3,6,5,1,2,3,5][l.g]]
 let dd=code==='brush'?4:code.startsWith('D')?+code.slice(1):({head:1,body:2,hand:3,light:6,style:1})[code]??0
 function step(n){sessionStorage.setItem("lesson-"+id,n);J(n);window.scrollTo(0,0)}
 return <article><button className="back" onClick={()=>go(0)}>← Все уроки</button>　<small>{pad(id)} / {N}　·　{l.time} мин</small><h1>{l.title}</h1><p className="lead">{l.idea}</p>
 <div className="rail">{l.cards.map((x,n)=><button key={n} className={j===n?'chosen':''} onClick={()=>step(n)}><small>{db['s'+id+'-'+n]?'✓ ':''}ШАГ {n+1}</small><br/>{x.t}</button>)}</div>
 <div className="spread"><div><h2>{c.t}</h2><p className="route">{c.r.split(' → ').map((r,n)=><React.Fragment key={n}>{n?' → ':''}<kbd>{r}</kbd></React.Fragment>)}</p>
 <ol>{c.action.split(/(?<=[.!?])\s+(?=[А-ЯЁA-Z0-9])/).map((s,n)=><li key={n}>{s}</li>)}</ol>
 <div className="result"><b>Проверь результат</b><p>{c.result}</p></div></div>
 <div className="visual"><Example key={j} code={code} j={j}/>{id===13&&<Graph code="grid"/>}{[8,12,45,46,47,48,49].includes(id)&&<p><a download href="Guides/UV-Bake.blend">↓ UV-Bake.blend · практика UV и запекания</a></p>}<div className="actions">
 {code.startsWith('A')&&<button onClick={()=>{Art(+code.slice(1));go(6)}}>Открыть в атласе ↗</button>}
 {code.startsWith('M')&&<button onClick={()=>{Model(+code.slice(1));go(2)}}>Разобрать модель ↗</button>}
 {(code==='R'||id>=3&&id<=8)&&<a download href="Relay.blend">↓ Relay.blend</a>}
 {([3,7,8,12].includes(l.g)||code==='hero')&&<button onClick={()=>{Guide(dd);go(3)}}>На холст ↗</button>}
 </div></div></div>
 <div className="actions"><button disabled={!j} onClick={()=>step(j-1)}>←</button><button className="cta" onClick={()=>{put({[k]:true});if(j+1<l.cards.length)step(j+1);else document.querySelector('#control').scrollIntoView()}}>{db[k]?'✓ ':''}{j===l.cards.length-1?'К проверке':'Выполнил · дальше →'}</button><button onClick={()=>put({[k]:!db[k]})}>{db[k]?'Снять отметку':'Отметить шаг'}</button></div>
 {l.error&&<details><summary>Что делать, если не получилось</summary><p>{l.error}</p></details>}
 <details><summary>Куда нажать в Blender · первый запуск</summary><p>Команда действует там, где находится указатель. Для сочетания клавиш с плюсами удерживай модификатор. Стрелка означает следующее действие. ЛКМ — левая кнопка мыши, ПКМ — правая. Для перевода взгляда на выделение без нампада открой N → Studio → К выделению.</p><p>Сверху слева в 3D Viewport переключай Object Mode для предмета и Edit Mode для вершин. Справа вверху Outliner — список объектов. Под ним Properties. Вкладка с гаечным ключом открывает модификаторы. Панель N открывается внутри текущего редактора. F3 ищет команду в этом режиме.</p></details>
 <details><summary>Видеоурок и дополнительное чтение</summary><p>{name} · на английском. В роликах Blender 2.80 расположение кнопок отличается. Следуй снимкам 5.3 выше.</p><a href={'https://www.youtube.com/watch?v='+vid} target="_blank">Смотреть на YouTube ↗</a>　<button onClick={()=>V(!video)}>{video?'Скрыть':'Загрузить видео'}</button>{video&&<iframe title={name} src={'https://www.youtube-nocookie.com/embed/'+vid} allowFullScreen/>}
 <p><a target="_blank" href={[3,7,8,12].includes(l.g)?'https://drawabox.com/lesson/1':'https://docs.blender.org/manual/en/5.3/search.html?q='+encodeURIComponent(['navigation','bevel','nodes','','sculpt','posing','cycles','','','array','uv bake','nodes','brush'][l.g])}>Дополнительный материал ↗</a></p></details>
 <h2 id="control">Теперь без подсказок</h2><p>{l.goal}</p><Quiz l={l}/><textarea value={db['n'+id]||''} onChange={e=>put({['n'+id]:e.target.value})} placeholder="Запиши, что повторишь по памяти…"/><div className="actions"><button onClick={()=>go(1,Math.max(0,id-1))}>←</button><button className="cta" onClick={()=>mark(id)}>{db['d'+id]?'✓ Пройдено · отменить':'Отметить пройденным'}</button><button onClick={()=>go(id===N-1?0:1,(id+1)%N)}>Далее →</button></div></article>
}
const paths=[
'M160 135L290 190 440 130V215L290 365 160 225Z M290 190V365M160 135L300 112 440 130',
'M165 195A124 124 0 1 1 405 191L393 247Q350 347 313 358Q220 328 181 266ZM179 222Q133 180 163 247L191 266M215 203Q246 182 285 206Q246 240 215 203M340 202Q368 183 389 200Q369 231 340 202M325 220L340 258 318 264M283 300Q315 293 340 298M226 315L211 402M352 338L364 402M291 45Q359 165 313 358M164 181Q287 223 408 181',
'M334 17Q265 162 313 242L316 405M230 100L371 76M257 208L350 229M301 48a26 34 0 1 0 52 0a26 34 0 1 0 -52 0M240 138a58 64 0 1 0 116 0a58 64 0 1 0 -116 0M260 197L350 219 336 257 257 242Z M239 98L199 168 249 203 210 163 254 112M356 84L391 151 403 225 374 153 340 105M257 239L217 310 174 383 196 386 241 320 299 249 M299 251L309 327 304 396H330L338 324 336 249M302 397L358 410H302ZM175 384L142 404H193L196 386',
'M240 389L222 302 155 214Q145 179 173 194L230 244 219 93Q231 61 248 94L267 192 273 50Q288 26 302 51L306 187 326 72Q344 53 354 82L344 209 380 133Q399 117 403 146L372 272 344 389Z M230 244Q287 272 280 340 M234 230L267 192 306 187 344 209 379 242 M226 149L257 144M224 119L251 114M273 132H304M273 89H303M316 146L349 150M321 105L352 111M357 185L387 197M368 162L397 172',
'M100 95H500M100 165L500 120M100 260L500 180M100 365L500 235',
'M185 107a115 48 0 1 0 230 0a115 48 0 1 0 -230 0V310a115 48 0 0 0 230 0V107M185 310a115 48 0 0 1 230 0',
'M110 206a110 110 0 1 0 220 0a110 110 0 1 0 -220 0M144 285Q277 226 288 119M351 200L430 171 509 195V291L430 325 351 298ZM351 200L430 226 509 195M430 226V325']
function compare(canvas,i){
 const mask=(src)=>{let a=document.createElement('canvas');a.width=300;a.height=215;let c=a.getContext('2d');if(src)c.drawImage(src,0,0,300,215);else{c.scale(.5,.5);c.lineWidth=3;c.stroke(new Path2D(paths[i]))}let data=c.getImageData(0,0,300,215).data;return Uint8Array.from({length:64500},(_,j)=>data[j*4+3]>8?1:0)}
 let a=mask(canvas),b=mask(null)
 function ratio(x,y){let good=0,total=0;for(let j=0;j<x.length;j++)if(x[j]){total++;outer:for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++)if(u*u+v*v<=16&&y[j+300*u+v]){good++;break outer}}return good/(total||1)}
 let p=ratio(a,b),r=ratio(b,a);return [Math.round(200*p*r/(p+r||1)),Math.round(p*100),Math.round(r*100)]
}
function Draw({initial}){
 const [brush,F]=state('Перо'),[i,I]=state(initial),[mode,M]=state(0),[color,C]=state('#20252f'),[width,W]=state(5),[eraser,E]=state(false),[result,R]=state(null),[last,L]=state(null),[pressure,P]=state(true),[tilt,T]=state(true),[hint,H]=state(false)
 const ref=useRef(),hist=useRef([]),prev=useRef(),sensor=useRef(),pointer=useRef(null)
 const context=()=>ref.current.getContext('2d')
 function stash(){window.formaDirty=true;hist.current.push(context().getImageData(0,0,1800,1290));if(hist.current.length>8)hist.current.shift()}
 function clean(){stash();context().clearRect(0,0,1800,1290);R(null)}
 function point(e){
 let a=ref.current,b=a.getBoundingClientRect(),scale=Math.min(b.width/600,b.height/430),x=3*((e.clientX-b.left-b.width/2)/scale+300),y=3*((e.clientY-b.top-b.height/2)/scale+215),p=e.pointerType==='pen'?e.pressure:1,t=e.pointerType==='pen'?Math.min(1,Math.hypot(e.tiltX||0,e.tiltY||0)/85):0
 sensor.current.textContent=e.pointerType==='pen'?'Перо '+Math.round(p*100)+'% · '+(e.tiltX||0)+'° / '+(e.tiltY||0)+'°':'Мышь / касание'
 if(e.pointerId!==pointer.current)return
 let c=context(),from=prev.current||[x-.1,y];c.beginPath();c.moveTo(...from);c.lineTo(x,y);c.lineWidth=3*width*(pressure?.14+.86*p:1)*(tilt?1+t:1)*(eraser?3:1);c.strokeStyle=color;c.globalAlpha=brush==='Лессировка'&&!eraser?.17:1;c.shadowBlur=brush==='Мягкая'&&!eraser?width*2:0;c.shadowColor=color;c.globalCompositeOperation=eraser?'destination-out':'source-over';c.lineCap=brush==='Маркер'?'square':'round';c.stroke();prev.current=[x,y]
 }
 function save(){let a=document.createElement('a');a.download='forma-'+Date.now()+'.png';a.href=ref.current.toDataURL();a.click();window.formaDirty=false}
 function switchMode(n){if(n===1&&mode===0)L(compare(ref.current,i));clean();M(n)}
 return <div className="studio"><div className="tools"><select value={i} onChange={e=>{I(+e.target.value);M(0);clean();L(null)}}>{['Коробка','Голова','Жест','Кисть','Линии','Цилиндр','Натюрморт'].map((t,n)=><option key={n} value={n}>{t}</option>)}</select>
 {['1 · Обводка','2 · По памяти','Свободно'].map((t,n)=><button key={t} className={mode===n?'cta':''} onClick={()=>{if(n!==mode)switchMode(n)}}>{t}</button>)}
 <select aria-label="Кисть" value={brush} onChange={e=>F(e.target.value)}>{['Перо','Маркер','Лессировка','Мягкая'].map(x=><option key={x}>{x}</option>)}</select><input aria-label="Цвет" type="color" value={color} onChange={e=>{C(e.target.value);E(false)}}/><input aria-label="Размер" type="range" min="1" max="48" value={width} onChange={e=>W(+e.target.value)}/>{width}
 <button onClick={()=>E(!eraser)} className={eraser?'cta':''}>{eraser?'Ластик':'Кисть'}</button>
 <button onClick={()=>{let h=hist.current.pop();if(h){context().putImageData(h,0,0);R(null)}}} title="Отмена">↶</button><button onClick={clean}>Очистить</button><button onClick={save}>↓ PNG</button>
 {mode!==2&&<button className="cta" onClick={()=>R(compare(ref.current,i))}>Сравнить</button>}
 <button onClick={()=>H(!hint)}>?</button></div>
 <div className="tools sub"><label><input type="checkbox" checked={pressure} onChange={()=>P(!pressure)}/> Нажим</label><label><input type="checkbox" checked={tilt} onChange={()=>T(!tilt)}/> Наклон</label><span ref={sensor}>Коснись пером</span>
 {last&&mode===1&&<span>С опорой {last[0]}%</span>}{result&&<strong>Сходство {result[0]}% · точность {result[1]}% · покрытие {result[2]}%</strong>}</div>
 {hint&&<p>Обведи синий контур. Нажми «По памяти», чтобы очистить лист и спрятать опору. После попытки сравни рисунок с оранжевым контуром. Оценка учитывает лишние и пропущенные линии в исходном положении. Для игры выбери толщину 2–5. Наклон расширяет мазок. При смене упражнения или выходе сохрани PNG заранее.</p>}
 <div className="stage"><div className="board"><svg viewBox="0 0 600 430">{(mode===0||result)&&<path d={paths[i]} fill="none" stroke={result?'#f18441':'#89a6d2'} strokeWidth="2.5"/>}</svg><canvas ref={ref} width="1800" height="1290" onPointerDown={e=>{if(pointer.current!=null||e.button!==0)return;R(null);stash();pointer.current=e.pointerId;e.target.setPointerCapture(e.pointerId);prev.current=null;point(e)}} onPointerMove={e=>{let list=e.nativeEvent.getCoalescedEvents?.();if(list?.length)list.forEach(point);else point(e)}} onLostPointerCapture={e=>{if(pointer.current===e.pointerId)pointer.current=null}} onPointerUp={()=>pointer.current=null}/></div></div></div>
}
function Viewer(){
 let [low,B]=state(false),ref=useRef(),instance=useRef(),[on,A]=state(false),[wire,W]=state(false),[status,Q]=state('')
 useEffect(()=>{if(!on)return;let active=true;Q('Загрузка…')
 async function start(){
 try{if(!window.showSolstice)await new Promise((ok,bad)=>{let script=document.createElement('script');script.onload=ok;script.onerror=bad;script.src='art/scene.js';document.head.appendChild(script)})
 if(!active)return;let inst=await window.showSolstice(ref.current,()=>active,low)
 if(inst&&active){instance.current=inst;Q(inst.tris.toLocaleString('ru')+' трис')}}
 catch(e){console.warn(e);if(active){Q('Нужен WebGL 2');A(false)}}}
 start();return ()=>{active=false;instance.current?.dispose();instance.current=null}},[on,low])
 return <div className="viewer"><div className="orb" ref={ref}>{!instance.current&&!status.includes('трис')&&<img src="art/lux.png" alt="Фонарь с золотой филигранью"/>}</div>
 <div className="vtools">{on?<><button onClick={()=>{instance.current?.wire(!wire);W(!wire)}}>{wire?'Материал':'Сетка'}</button><button onClick={()=>{W(false);B(!low)}}>{low?"High":"Low"}</button><button title="Сброс вида" onClick={()=>instance.current?.reset()}>↺</button></>:<button onClick={()=>A(true)}>⟳　Вращать в 3D</button>}<small>{status}</small></div></div>
}
function Budget(){
 const [n,N]=state(2048),[d,D]=state(512),[m,M]=state(.5),[count,K]=state(20),[high,H]=state(3)
 return <div className="quiz calc"><b>Калькулятор ассета</b><p>Карта <select onChange={e=>N(+e.target.value)} value={n}>{[256,512,1024,2048,4096,8192].map(x=><option key={x}>{x}</option>)}</select></p>
 <label>Длина {m} м<input type="range" min=".1" max="4" step=".1" value={m} onChange={e=>M(+e.target.value)}/></label>
 <label>Плотность {d} px/м<input type="range" min="128" max="2048" step="128" value={d} onChange={e=>D(+e.target.value)}/></label>
 <p>{Math.round(m*d)} px · {(m*d/n*100).toFixed(1)}% стороны карты</p><progress max="1" value={Math.min(1,m*d/n)}/><p>{m*d>n?'Участок длиннее карты. Проверь масштаб. ':''}RGBA8 без сжатия · {4*n*n/1048576} МиБ, с mip ≈ {(16*n*n/3/1048576).toFixed(2)} МиБ</p>
 <label>Объектов {count}<input type="range" min="1" max="100" value={count} onChange={e=>{K(+e.target.value);H(Math.min(high,+e.target.value))}}/></label>
 <label>Вблизи {high}<input type="range" min="0" max={count} value={high} onChange={e=>H(+e.target.value)}/></label>
 <b>{high*3000+(count-high)*500} трис</b> вместо {count*3000}<p>Ближний уровень 3000, дальний 500. Упражнение — размести не меньше 20 объектов, минимум 3 близко, уложись в 18 000.</p><strong>{count>=20&&high>=3&&high*3000+(count-high)*500<=18000?'✓ Бюджет соблюдён':'Измени распределение'}</strong></div>
}
const graphExtra={O:['ORM',[['AO','Image','Combine Color','Red'],['Roughness','Image','Combine Color','Green'],['Metallic','Image','Combine Color','Blue'],['Combine Color','Image','File Output','Image']]],G:['Радиальный массив',[['Mesh Circle','Mesh','Instance on Points','Points'],['Cube','Mesh','Instance on Points','Instance'],['Position','Position','Align Rotation to Vector','Vector'],['Align Rotation to Vector','Rotation','Instance on Points','Rotation'],['Instance on Points','Instances','Group Output','Geometry']]],grid:['Линейный массив',[['Mesh Line','Mesh','Instance on Points','Points'],['Cube','Mesh','Instance on Points','Instance'],['Index','Index','Multiply','Value'],['Multiply','Value','Add','Value'],['Add','Value','Combine XYZ','X'],['Combine XYZ','Vector','Instance on Points','Scale'],['Instance on Points','Instances','Group Output','Geometry']]]}
function Graph({code}){
 let [title,links]=graphExtra[code]||graphs[+code.slice(1)], [play,P]=state(false),[n,N]=state(0),[bad,B]=state(false)
 let wires=code.startsWith('S')?[...links.slice(2,4),links[1],...links.slice(4),links[0]]:links
 let target=wires[n]?.[3],options=[...new Set([target,'Surface','Vector','Height','Color','Scale','Normal','Geometry'])].slice(0,4).sort()
 return <div className="graph"><h3>{title} · связи</h3><button onClick={()=>{P(!play);N(0);B(false)}}>{play?'Показать схему':'Игра · найди вход'}</button>
 {wires.map(([a,x,b,y],i)=>play&&i>n?null:<div className="wire" key={i}><div><b>{a}</b><small>{x} ●</small></div><span>⟶</span><div><b>{b}</b><small>● {play&&i===n?'?':y}</small></div></div>)}
 {play&&(n===wires.length?<b>✓ Все связи собраны</b>:<><p>Выбери вход для последнего провода.</p><div className="actions">{options.map(x=><button key={x} onClick={()=>{B(x!==target);if(x===target)N(n+1)}}>{x}</button>)}</div>{bad&&<p>Этот вход не подходит для нашей схемы. Сверь тип данных и назначение узла.</p>}</>)}
 {(code==="G"||code==="grid")&&<a download href="Guides/Geometry.blend">↓ Geometry.blend</a>}{code.startsWith('S')&&<a download href="Guides/Patterns.blend">↓ 6 материалов · Patterns.blend</a>}</div>
}
function Style(){
 const [cut,C]=state(50),[tone,T]=state(100),[contrast,X]=state(100)
 return <div className="quiz calc"><div style={{aspectRatio:'0.89',position:'relative',filter:'saturate('+tone+'%) contrast('+contrast+'%)'}}>{['left','right'].map((side,i)=><div key={side} style={{position:'absolute',inset:0,background:'url(art/style.png) '+side+' center / 200% 100%',clipPath:i?'inset(0 0 0 '+cut+'%)':'none'}}/>)}<div style={{position:'absolute',height:'100%',left:cut+'%',borderLeft:'2px solid white'}}/></div><label>Графика / объём<input type="range" value={cut} onChange={e=>C(+e.target.value)}/></label><label>Насыщенность {tone}%<input type="range" max="160" value={tone} onChange={e=>T(+e.target.value)}/></label><label>Контраст {contrast}%<input type="range" min="70" max="160" value={contrast} onChange={e=>X(+e.target.value)}/></label><small>Оригинальный пример · ИИ</small></div>
}

createRoot(document.getElementById('app')).render(<App/>)
