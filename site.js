document.documentElement.classList.add('js-ready');

document.querySelectorAll('[data-menu-toggle]').forEach((button)=>{
  const nav=document.getElementById(button.getAttribute('aria-controls'));
  if(!nav)return;
  const close=()=>{button.setAttribute('aria-expanded','false');nav.classList.remove('is-open')};
  button.addEventListener('click',()=>{
    const open=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('is-open',open);
  });
  nav.querySelectorAll('a').forEach((link)=>link.addEventListener('click',close));
  button.addEventListener('keydown',(event)=>{if(event.key==='Escape')close()});
});

document.querySelectorAll('[data-year]').forEach((node)=>node.textContent=String(new Date().getFullYear()));

const galleries=[...document.querySelectorAll('.gallery')];
if(galleries.length){
  const isArabic=document.documentElement.lang==='ar';
  const dialog=document.createElement('dialog');
  dialog.className='gallery-lightbox';
  dialog.setAttribute('aria-label',isArabic?'عارض صور اللعبة':'Gameplay screenshot viewer');
  dialog.innerHTML=isArabic
    ? '<button class="lightbox-close" type="button" aria-label="إغلاق">×</button><button class="lightbox-prev" type="button" aria-label="الصورة السابقة">‹</button><img alt=""><button class="lightbox-next" type="button" aria-label="الصورة التالية">›</button><span class="lightbox-count" aria-live="polite"></span>'
    : '<button class="lightbox-close" type="button" aria-label="Close">×</button><button class="lightbox-prev" type="button" aria-label="Previous screenshot">‹</button><img alt=""><button class="lightbox-next" type="button" aria-label="Next screenshot">›</button><span class="lightbox-count" aria-live="polite"></span>';
  document.body.append(dialog);
  const image=dialog.querySelector('img');
  const count=dialog.querySelector('.lightbox-count');
  let items=[],index=0,startX=0;
  const show=(next)=>{index=(next+items.length)%items.length;image.src=items[index].dataset.full||items[index].currentSrc||items[index].src;image.alt=items[index].alt;count.textContent=(items[index].dataset.caption || "") + `${index+1} / ${items.length}`};
  const close=()=>dialog.close();
  dialog.querySelector('.lightbox-close').addEventListener('click',close);
  dialog.querySelector('.lightbox-prev').addEventListener('click',()=>show(index-1));
  dialog.querySelector('.lightbox-next').addEventListener('click',()=>show(index+1));
  dialog.addEventListener('click',(event)=>{if(event.target===dialog)close()});
  dialog.addEventListener('keydown',(event)=>{if(event.key==='ArrowLeft'){event.preventDefault();show(index-1)}else if(event.key==='ArrowRight'){event.preventDefault();show(index+1)}});
  dialog.addEventListener('touchstart',(event)=>{startX=event.changedTouches[0].clientX},{passive:true});
  dialog.addEventListener('touchend',(event)=>{const delta=event.changedTouches[0].clientX-startX;if(Math.abs(delta)>55)show(index+(delta<0?1:-1))},{passive:true});
  galleries.forEach((gallery)=>{
    const galleryItems=[...gallery.querySelectorAll('img')];
    galleryItems.forEach((item,itemIndex)=>{
      item.tabIndex=0;
      item.setAttribute('role','button');
      item.setAttribute('aria-haspopup','dialog');
      item.setAttribute('aria-label',`${item.alt} (${itemIndex+1} / ${galleryItems.length})`);
      const open=()=>{items=galleryItems;show(itemIndex);dialog.showModal();dialog.querySelector('.lightbox-close').focus()};
      item.addEventListener('click',open);
      item.addEventListener('keydown',(event)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open()}});
    });
  });
}

document.querySelectorAll('.catalog').forEach(section => {
  const cards = [...section.querySelector('[id$="-list"]').children];
  const categories = cards.map(card => card.querySelector('.product-category').textContent);
  const choices = [...new Set(categories)];
  if (choices.length < 2) return;

  const filters = document.createElement('div');
  filters.className = 'catalog-filters';
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-labelledby', section.id + '-title');
  for (const category of ['', ...choices]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = category || (document.documentElement.lang === 'ar' ? 'الكل' : 'All');
    button.setAttribute('aria-controls', section.id + '-list');
    button.setAttribute('aria-pressed', String(!category));
    button.addEventListener('click', () => {
      for (const option of filters.children) {
        option.setAttribute('aria-pressed', String(option === button));
      }
      cards.forEach((card, index) => {
        card.hidden = Boolean(category && categories[index] !== category);
      });
    });
    filters.append(button);
  }
  section.querySelector('.section-head').after(filters);
});
