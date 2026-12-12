
const mainImage=document.querySelector('#mainImage');
document.querySelectorAll('.thumb').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('.thumb').forEach(x=>x.classList.remove('active'));button.classList.add('active');mainImage.src=button.dataset.image;mainImage.alt=`Obrázek ${[...button.parentNode.children].indexOf(button)+1} Vitalis Reset`;}));
const kits=[...document.querySelectorAll('.kit')];const status=document.querySelector('.kit-status');const buy=document.querySelector('#buyButton');const stickyPrice=document.querySelector('#stickyPrice');const stickyBuy=document.querySelector('.sticky-buy a');
function selectKit(kit){kits.forEach(k=>{const selected=k===kit;k.classList.toggle('chosen',selected);k.setAttribute('aria-checked',String(selected));});const n=kit.dataset.qty,price=kit.dataset.price;const formatted=Number(price).toLocaleString('cs-CZ');status.textContent=`${n}× balení – Vitalis Reset – ${formatted} Kč`;stickyPrice.textContent=`${n}× balení – Vitalis Reset – ${formatted} Kč`;buy.href=kit.dataset.checkout;if(stickyBuy)stickyBuy.href=kit.dataset.checkout;}
kits.forEach(k=>k.addEventListener('click',()=>selectKit(k)));document.querySelectorAll('a[href="#buy"]:not(#buyButton)').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();document.querySelector('#buy').scrollIntoView({behavior:'smooth'});}));
document.querySelectorAll('.support-toggle').forEach(button=>button.addEventListener('click',()=>{const panel=document.getElementById(button.getAttribute('aria-controls'));const expanded=button.getAttribute('aria-expanded')==='true';button.setAttribute('aria-expanded',String(!expanded));button.setAttribute('aria-label',expanded?'Rozbalit informace':'Sbalit informace');button.querySelector('span').textContent=expanded?'+':'−';panel.hidden=expanded;}));
document.querySelectorAll('.carousel').forEach(function(carousel){
  const track=carousel.querySelector('.carousel__track');
  if(!track)return;
  const slides=Array.from(track.children);
  const dots=carousel.querySelector('.carousel__dots');
  const prev=carousel.querySelector('.carousel__btn--prev');
  const next=carousel.querySelector('.carousel__btn--next');
  if(!slides.length||!dots)return;
  const gap=parseFloat(getComputedStyle(track).columnGap||getComputedStyle(track).gap)||0;
  const step=()=>slides[0].getBoundingClientRect().width+gap;
  slides.forEach((s,i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.setAttribute('aria-label','Přejít na snímek '+(i+1)+' z '+slides.length);
    b.addEventListener('click',()=>track.scrollTo({left:i*step(),behavior:'smooth'}));
    dots.appendChild(b);
  });
  const sync=()=>{
    const i=Math.min(slides.length-1,Math.max(0,Math.round(track.scrollLeft/step())));
    Array.from(dots.children).forEach((d,j)=>{if(j===i){d.setAttribute('aria-current','true')}else{d.removeAttribute('aria-current')}});
    const canScroll=track.scrollWidth>track.clientWidth+4;
    const atStart=track.scrollLeft<=2;
    const atEnd=track.scrollLeft>=track.scrollWidth-track.clientWidth-2;
    if(prev){prev.disabled=!canScroll||atStart}
    if(next){next.disabled=!canScroll||atEnd}
  };
  let raf=0;
  track.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(sync)},{passive:true});
  if(prev){prev.addEventListener('click',()=>track.scrollTo({left:track.scrollLeft-step(),behavior:'smooth'}))}
  if(next){next.addEventListener('click',()=>track.scrollTo({left:track.scrollLeft+step(),behavior:'smooth'}))}
  track.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'){e.preventDefault();track.scrollTo({left:track.scrollLeft+step(),behavior:'smooth'})}
    if(e.key==='ArrowLeft'){e.preventDefault();track.scrollTo({left:track.scrollLeft-step(),behavior:'smooth'})}
  });
  window.addEventListener('resize',sync);
  sync();
});

// Meta Pixel 989448883965506: inicializado direto, sem banner de consentimento.
(function(){
  const pixelId='989448883965506';
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=true;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init',pixelId);
  window.fbq('track','PageView');
  if(buy)buy.addEventListener('click',event=>{
    const selected=document.querySelector('.kit.chosen');
    const destination=selected?.dataset.checkout||buy.href;
    event.preventDefault();
    if(window.fbq&&selected){
      window.fbq('track','InitiateCheckout',{
        value:Number(selected.dataset.price),
        currency:'CZK',
        content_name:'Vitalis Reset',
        content_type:'product',
        contents:[{id:'vitalis-reset',quantity:Number(selected.dataset.qty)}]
      });
    }
    window.setTimeout(()=>{window.location.href=destination},250);
  });
})();
