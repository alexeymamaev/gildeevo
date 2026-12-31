(function project(){
 const scenes=[
  ['01-soft-day','Садовый фасад','Пять окон под крышей сохраняются. Верхний этаж можно обшить тёмной лиственницей, а вдоль веранды сделать террасу с широкой ступенью в сад.','0059','Дом из сада','На фото видны кирпичная веранда и деревья перед окнами. В проекте кроны прорежены, чтобы открыть вид из дома.'],
  ['02-entry','У ворот','Светлая штукатурка объединит дом и боковую пристройку. Для въезда подойдут две полосы мощения в гравии.','0064','Въезд с аллеи','Вид с аллеи на торец дома и пристройку. В проекте сохранены три маленьких окна вдоль проезда.'],
  ['10-drive','Участок с высоты','Одна из идей — ставить по две машины с каждой стороны дома, оставив сад свободным. Второй въезд и ширину проездов нужно уточнить на месте.'],
  ['09-morning','Утро на террасе','У окон хватит места для двух кресел и столика. Здесь можно пить кофе в тени яблони и видеть сад до самой дальней ограды.','0056','Вход и веранда','Под широким свесом крыши проходит веранда. В проекте рядом с ней появляется открытый настил для утреннего кофе.'],
  ['04-garden','Вид с террасы','Между домом и столовой — дорожка из светлых плит. Гортензии и злаки растут по краям, в центре остаётся лужайка для игр.','6453','Сад со стороны веранды','Сад с плодовыми деревьями. На открытой площадке в глубине участка летом ставили шатёр.'],
  ['05-lunch','Обед в саду','На месте летнего шатра можно поставить деревянный павильон со столом на шестерых. От веранды до стола всего несколько шагов.','6457','Шатёр в саду','Здесь летом собирались за столом. На эту площадку мы примерили павильон с деревянными рейками и открытым видом в сад.'],
  ['08-evening','Вечер у воды','В глубине сада можно поставить три кресла у неглубокой чаши с водой. Отсюда через лужайку видны освещённые окна дома.','6426','Дальняя часть сада','Так выглядел участок у дальней ограды. В этой части сада можно устроить тихое место для отдыха.']
 ];
 const $=s=>document.querySelector(s);
 const $$=s=>Array.from(document.querySelectorAll(s));
 const panel=$('#project'),zoom=$('#project-zoom'),movie=$('#project-video'),video=$('#project-player');
 const strip=$('.vision-strip'),compare=$('.vision-compare'),photo=$('#vision-photo'),large=$('#zoom-img');
 let pos=0,archive=false;
 const count=i=>String(i+1).padStart(2,'0');
 const thumbs=scenes.map(([key,title],i)=>{
  const btn=document.createElement('button');
  const img=new Image();
  img.loading='lazy';img.alt='';img.src=`assets/project-${key}-thumb.webp`;img.width=300;img.height=200;
  btn.append(img);btn.setAttribute('aria-label',title);btn.title=title;
  btn.onclick=()=>select(i,false);
  strip.append(btn);
  return btn;
 });
 function select(index,showArchive){
  pos=(index+scenes.length)%scenes.length;
  const [key,title,text,photoId,oldTitle,oldText]=scenes[pos];
  archive=!!(showArchive&&photoId);
  const label=archive?'Архивное фото':'Проект';
  const caption=archive?oldTitle:title;
  const base='assets/'+(archive?photoId:'project-'+key);
  const src=base+'.webp';
  photo.sizes='(max-width: 820px) 100vw, 56vw';
  const fullWidth=archive?(['0064','6426'].includes(photoId)?1540:1920):1536;
  photo.srcset=`${base}-s.webp ${archive?780:810}w, ${src} ${fullWidth}w`;
  photo.src=src;
  photo.alt=label+'. '+caption;
  compare.hidden=!photoId;
  $$('.vision-compare button').forEach(b=>b.setAttribute('aria-pressed',String(archive===(b.dataset.mode==='archive'))));
  $('#vision-name').textContent=caption;
  $('#vision-text').textContent=archive?oldText:text;
  const number=count(pos)+' / '+count(scenes.length-1);
  $('#vision-index').textContent=number;
  thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pos)));
  if(zoom.open){
   large.src=src;large.alt=photo.alt;
   $('#zoom-label').textContent=`${number}　${label} · ${caption}`;
   $('#zoom-compare').hidden=!photoId;
   $('#zoom-compare').textContent=archive?'Посмотреть проект':'Архивное фото';
  }
 }
 const turn=dir=>select(pos+dir,false);
 $$('[data-turn]').forEach(b=>b.onclick=()=>turn(Number(b.dataset.turn)));
 $$('[data-mode]').forEach(b=>b.onclick=()=>select(pos,b.dataset.mode==='archive'));
 $('#enlarge').onclick=()=>{zoom.showModal();select(pos,archive)};
 $('#zoom-compare').onclick=()=>select(pos,!archive);
 zoom.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
 });
 panel.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();turn(e.key==='ArrowRight'?1:-1);
   if(strip.contains(e.target))thumbs[pos].focus({preventScroll:true});
  }
 });
 swipe(large,turn);swipe($('#enlarge'),turn);
 select(0,false);
 function startMovie(){
  movie.showModal();
  if(!video.getAttribute('src')){
   video.poster='assets/project-01-soft-day-s.webp';
   video.src='assets/project.mp4';
  }
  video.currentTime=0;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)video.play().catch(()=>{video.controls=true});
 }
 $$('[data-movie]').forEach(b=>b.onclick=startMovie);
 movie.addEventListener('close',()=>video.pause());
 $('[data-views]').onclick=()=>{movie.close();panel.focus({preventScroll:true});panel.scrollIntoView({block:'start'})};
 $('[data-visit]').onclick=()=>{movie.close();$('#contact').showModal()};
})();
