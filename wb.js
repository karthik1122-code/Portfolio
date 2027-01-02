// Webloom — shared motion: sticky nav, in-view video, scroll reveals, hero stagger
(()=>{
try{if(window.Lenis){const l=new Lenis({lerp:.09});function raf(t){l.raf(t);requestAnimationFrame(raf)}requestAnimationFrame(raf)}}catch(e){}

const nav=document.getElementById('nav');
if(nav)addEventListener('scroll',()=>nav.classList.toggle('stuck',scrollY>40),{passive:true});
const vids=document.querySelectorAll('video[data-src]');
if(vids.length){const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}),{threshold:.25});vids.forEach(v=>vio.observe(v));}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(calm)return;
// custom cursor (desktop, motion on)
if(matchMedia('(pointer:fine)').matches){const c=document.createElement('div');c.className='cur';document.body.appendChild(c);let cx=innerWidth/2,cy=innerHeight/2,tx=cx,ty=cy;addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;c.classList.add('on')});addEventListener('pointerdown',()=>c.classList.add('big'));addEventListener('pointerup',()=>c.classList.remove('big'));(function lp(){cx+=(tx-cx)*.2;cy+=(ty-cy)*.2;c.style.transform='translate('+cx+'px,'+cy+'px) translate(-50%,-50%)';requestAnimationFrame(lp)})();const H='a,button,.proj,.pf,.wk,.tier,.tool,summary,input,.toggle button';document.addEventListener('pointerover',e=>{if(e.target.closest&&e.target.closest(H))c.classList.add('big')});document.addEventListener('pointerout',e=>{if(e.target.closest&&e.target.closest(H))c.classList.remove('big')});}
// scroll reveals
const sel='.hd,.proj,.pf,.tool,.tier,.wk,.step,.about,.figs,.qrow,.ex>.c,.band>div,.incl>.row,.honest>.row';
const els=[...document.querySelectorAll(sel)].filter(e=>!e.closest('nav'));
els.forEach(e=>e.classList.add('reveal'));
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target);}}),{threshold:.1,rootMargin:'0px 0px -7% 0px'});
els.forEach(e=>rio.observe(e));
// hero load stagger
const hero=document.querySelector('.hero .hwrap,.phero .mx');
if(hero){const kids=[...hero.children];kids.forEach((k,i)=>{k.style.opacity='0';k.style.transform='translateY(20px)';k.style.transition=`opacity .85s var(--o) ${i*85}ms,transform .85s var(--o) ${i*85}ms`;});
 requestAnimationFrame(()=>requestAnimationFrame(()=>kids.forEach(k=>{k.style.opacity='';k.style.transform='';})));}
// hero deck parallax
const dk=document.querySelector('.deck');
if(dk&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const f1=dk.querySelector('.f1'),f2=dk.querySelector('.f2'),tg=dk.querySelector('.tag');addEventListener('pointermove',e=>{const x=(e.clientX/innerWidth-.5),y=(e.clientY/innerHeight-.5);if(f1)f1.style.transform=`translate(${x*8}px,${y*8}px)`;if(f2)f2.style.transform=`translate(${x*20}px,${y*20}px)`;if(tg)tg.style.transform=`translate(${x*-14}px,${y*-14}px)`;});}
})();
