const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const photos = [
 ['0059','Дом из сада',2019],['0056','Фасад со двора',2019],['6457','Шатёр в саду',2021],['0065','Аллея у леса',2019],
 ['1232','Высокий потолок в зале',2023],['6268','Комната с деревянной отделкой',2021],['1228','Застеклённая веранда',2023],
 ['6453','Вид от дома',2021],['6535','Дом из шатра',2021],['0058','Вдоль веранды',2019],['0060','Дом сбоку',2019],['0057','Вход в дом',2019]
];
const src = (n,small=false) => 'assets/'+photos[n][0]+(small?'-s':'')+'.webp';
const img = n => '<img loading="lazy" src="'+src(n,true)+'" alt="'+photos[n][1]+'">';
const arrow = '<svg><use href="#arr"/></svg>';
const num = n => String(n+1).padStart(2,'0');
const hero = [0,1,2,3];
const cover = $('#cover img');
const gardenCover = {srcset:cover.srcset, src:cover.src, alt:cover.alt};
const gallery = $('#gallery'), contact=$('#contact'), flight=$('#flight');
let current=0, view=0;
const move=(direction) => {
 view=(view+direction+hero.length)%hero.length;
 const n=hero[view];
 $('.hero-visual').classList.toggle('retouched',n===0);
 Object.assign(cover,n===0 ? gardenCover : {
  srcset:src(n,true)+' 780w, '+src(n)+' 1920w', src:src(n), alt:photos[n][1]
 });
 $('#position').textContent=num(view)+' / 04';
};
$('#tiles').innerHTML=[[5,'Внутри дома'],[2,'Сад и участок'],[3,'Аллея у леса']].map(([n,t])=>
 '<button class="tile" data-photo="'+n+'"><span>'+img(n)+'</span><b>'+t+arrow+'</b></button>').join('');
$('.grid').innerHTML=photos.map((p,n)=>'<button data-photo="'+n+'">'+img(n)+'<span>'+p[1]+'</span></button>').join('');
function openGallery(n){
 if(!gallery.open)gallery.showModal();
 gallery.classList.toggle('all',n==null);
 if(n==null){$('#showgrid').textContent='Все фотографии · '+photos.length;$('.grid button').focus({preventScroll:true});return;}
 current=(n+photos.length)%photos.length;
 const p=photos[current];
 $('#showgrid').textContent='Все фотографии';
 $('#large').src=src(current);$('#large').alt=p[1];
 $('#caption').textContent=num(current)+' / '+photos.length+'　'+p[1]+' · '+p[2];
}
const menu=$('.menu');
const collapse=()=>menu.setAttribute('aria-expanded','false');
menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(b!==menu)collapse();
 if(e.target===contact) {
  const r=contact.getBoundingClientRect();
  if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)contact.close();
 }
 if(!b)return;
 const d=b.dataset;
 if(b.matches('.close'))b.closest('dialog').close();
 if('step' in d)move(Number(d.step));
 if(b.id==='cover')openGallery(hero[view]);
 if('photo' in d)openGallery(Number(d.photo));
 if('all' in d)openGallery();
 if('dir' in d)openGallery(current+Number(d.dir));
 if('contact' in d)contact.showModal();
 if('flight' in d)startFilm();
 if('after' in d){flight.close();openGallery(3)}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')collapse();
 if(gallery.open&&!gallery.classList.contains('all')){
  if(e.key==='ArrowLeft')openGallery(current-1);
  if(e.key==='ArrowRight')openGallery(current+1);
 }
 if(flight.open&&e.code==='Space'&&!e.repeat&&e.target.id!=='toggle'){e.preventDefault();toggleFilm()}
});
function swipe(node,fn){
 let start;
 node.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 node.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>45&&Math.abs(dx)>1.4*Math.abs(dy))fn(dx<0?1:-1);
  start=null;
 },{passive:true});
}
swipe($('#large'),d=>openGallery(current+d));swipe($('#cover'),move);
const film=$('#film'),seek=$('.transport input'),toggle=$('#toggle');
function startFilm(){
 flight.showModal();
 toggle.focus({preventScroll:true});
 const cut=matchMedia('(max-aspect-ratio: 4/5)').matches?'flight-mobile':'flight';
 if(film.getAttribute('src')!=='assets/'+cut+'.mp4'){
  film.poster='assets/'+cut+'.webp';
  film.src='assets/'+cut+'.mp4';
 }
 film.currentTime=0;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)film.play().catch(update);
 else update();
}
function toggleFilm(){if(film.paused)film.play().catch(update);else film.pause()}
function update(){
 const t=film.currentTime;
 seek.value=film.duration?1000*t/film.duration:0;
 $('.transport output').textContent='0:'+String(Math.floor(t)).padStart(2,'0');
 toggle.textContent=film.paused?'▷':'Ⅱ';
 toggle.setAttribute('aria-label',film.paused?'Воспроизвести':'Пауза');
 $('#stage').textContent=t<9.8?'3D-схема':'Вид от ворот';
}
toggle.onclick=film.onclick=toggleFilm;
$('#replay').onclick=()=>{film.currentTime=0;film.play().catch(update)};
seek.oninput=()=>{if(film.duration)film.currentTime=film.duration*Number(seek.value)/1000};
for(const ev of ['timeupdate','play','pause','loadedmetadata','ended'])film.addEventListener(ev,update);
flight.onclose=()=>film.pause();
$('.screen').addEventListener('wheel',e=>{
 if(!Number.isFinite(film.duration))return;
 e.preventDefault();film.pause();film.currentTime=Math.max(0,Math.min(film.duration,film.currentTime+e.deltaY*.007));
},{passive:false});
