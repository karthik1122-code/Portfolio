// Webloom — shared motion: sticky nav, in-view video, scroll reveals, hero stagger
(()=>{
const nav=document.getElementById('nav');
if(nav)addEventListener('scroll',()=>nav.classList.toggle('stuck',scrollY>40),{passive:true});
const vids=document.querySelectorAll('video[data-src]');
if(vids.length){const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}),{threshold:.25});vids.forEach(v=>vio.observe(v));}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(calm)return;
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
})();
