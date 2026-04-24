
function formatBRL(v){return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});} 
function loadCart(){try{return JSON.parse(localStorage.getItem('recargabux_cart')||'[]')}catch(e){return []}}
function saveCart(cart){localStorage.setItem('recargabux_cart', JSON.stringify(cart)); updateCartCount();}
function updateCartCount(){const total=loadCart().reduce((a,b)=>a+(b.qty||0),0); document.querySelectorAll('[data-cart-count]').forEach(el=>el.textContent=total)}
updateCartCount();
document.querySelectorAll('.faq-question').forEach(btn=>btn.addEventListener('click',()=>{const item=btn.parentElement;const list=item.parentElement;list.querySelectorAll('.faq-item').forEach(el=>{if(el!==item)el.classList.remove('active')});item.classList.toggle('active')}));
const productsEl=document.getElementById('products');document.querySelector('.nav-btn.prev')?.addEventListener('click',()=>productsEl?.scrollBy({left:-320,behavior:'smooth'}));document.querySelector('.nav-btn.next')?.addEventListener('click',()=>productsEl?.scrollBy({left:320,behavior:'smooth'}));
document.querySelectorAll('[data-qty]').forEach(wrap=>{const input=wrap.querySelector('input');wrap.querySelector('[data-minus]')?.addEventListener('click',()=>{input.value=Math.max(1,(parseInt(input.value||1)||1)-1)});wrap.querySelector('[data-plus]')?.addEventListener('click',()=>{input.value=(parseInt(input.value||1)||1)+1})});
document.querySelectorAll('[data-add-cart]').forEach(btn=>btn.addEventListener('click',()=>{const p=JSON.parse(btn.dataset.product);const qtyInput=document.querySelector('.qty-input');const qty=Math.max(1, parseInt(qtyInput?.value||'1',10)||1);const cart=loadCart();const existing=cart.find(x=>x.slug===p.slug); if(existing){existing.qty+=qty}else{cart.push({...p, qty})} saveCart(cart); window.location.href='carrinho.html';}));
document.querySelectorAll('[data-buy-now]').forEach(btn=>btn.addEventListener('click',()=>{btn.closest('.product-info-box')?.querySelector('[data-add-cart]')?.click()}));
function renderCart(){const wrap=document.getElementById('cart-items'); if(!wrap) return; const cart=loadCart(); if(!cart.length){wrap.innerHTML='<div style="color:#bdbdbd;padding:8px 4px">Seu carrinho está vazio.</div>'; document.getElementById('summary-subtotal').textContent='R$ 0,00'; document.getElementById('summary-total').textContent='R$ 0,00'; const countEl=document.getElementById('summary-count'); if(countEl) countEl.textContent='0'; return;} wrap.innerHTML=cart.map((item,i)=>`<div class="cart-item"><div class="cart-thumb"><img src="assets/images/${item.image}" alt="${item.name}"></div><div><div class="cart-name">${item.name}</div><button class="remove-link" data-remove="${item.slug}">Excluir</button></div><div class="qty-inline"><button class="qty-square" data-cart-minus="${item.slug}">-</button><div class="qty-pill">${item.qty}</div><button class="qty-square" data-cart-plus="${item.slug}">+</button></div><div class="cart-price">${formatBRL(item.price_num*item.qty)}</div></div>`).join(''); const total=cart.reduce((a,b)=>a+(b.price_num*b.qty),0); const count=cart.reduce((a,b)=>a+b.qty,0); document.getElementById('summary-subtotal').textContent=`${formatBRL(total)}`; document.getElementById('summary-total').textContent=`${formatBRL(total)}`; const countEl=document.getElementById('summary-count'); if(countEl) countEl.textContent=count; wrap.querySelectorAll('[data-remove]').forEach(btn=>btn.addEventListener('click',()=>{saveCart(loadCart().filter(x=>x.slug!==btn.dataset.remove)); renderCart()})); wrap.querySelectorAll('[data-cart-minus]').forEach(btn=>btn.addEventListener('click',()=>{const cart=loadCart(); const item=cart.find(x=>x.slug===btn.dataset.cartMinus); if(item){item.qty=Math.max(1,item.qty-1)} saveCart(cart); renderCart()})); wrap.querySelectorAll('[data-cart-plus]').forEach(btn=>btn.addEventListener('click',()=>{const cart=loadCart(); const item=cart.find(x=>x.slug===btn.dataset.cartPlus); if(item){item.qty+=1} saveCart(cart); renderCart()})); }
renderCart();

const drawer=document.getElementById('mobileDrawer');
document.querySelector('.menu-btn')?.addEventListener('click',()=>{if(drawer) drawer.hidden=false; document.body.style.overflow='hidden';});
document.querySelectorAll('[data-close-menu]').forEach(el=>el.addEventListener('click',()=>{if(drawer) drawer.hidden=true; document.body.style.overflow='';}));


function loadCheckout(){try{return JSON.parse(localStorage.getItem('recargabux_checkout')||'{}')}catch(e){return {}}}
function saveCheckout(data){localStorage.setItem('recargabux_checkout', JSON.stringify(data||{}));}
function onlyDigits(v){return String(v||'').replace(/\D+/g,'')}
function sanitizeEmail(v){return String(v||'').trim().toLowerCase().replace(/​/g,'')}
function isValidEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(sanitizeEmail(v))}
function maskCPF(v){v=onlyDigits(v).slice(0,11); if(v.length<=3) return v; if(v.length<=6) return v.replace(/(\d{3})(\d+)/,'$1.$2'); if(v.length<=9) return v.replace(/(\d{3})(\d{3})(\d+)/,'$1.$2.$3'); return v.replace(/(\d{3})(\d{3})(\d{3})(\d{0,2}).*/,'$1.$2.$3-$4');}
function maskPhone(v){v=onlyDigits(v).slice(0,11); if(v.length<=2) return v.length?`(${v}`:v; if(v.length<=6) return v.replace(/(\d{2})(\d+)/,'($1) $2'); if(v.length<=10) return v.replace(/(\d{2})(\d{4})(\d+)/,'($1) $2-$3'); return v.replace(/(\d{2})(\d{5})(\d+)/,'($1) $2-$3');}
function initCheckoutForm(){
  const nameInput=document.getElementById('checkout-name');
  const cpfInput=document.getElementById('checkout-cpf');
  const emailInput=document.getElementById('checkout-email');
  const phoneInput=document.getElementById('checkout-phone');
  const continueBtn=document.getElementById('continue-checkout-btn');
  if(!continueBtn) return;
  const saved=loadCheckout();
  if(nameInput) nameInput.value=saved.name||'';
  if(cpfInput) cpfInput.value=maskCPF(saved.cpf||'');
  if(emailInput) emailInput.value=saved.email||'';
  if(phoneInput) phoneInput.value=maskPhone(saved.phone||'');
  cpfInput?.addEventListener('input',()=>{cpfInput.value=maskCPF(cpfInput.value);});
  phoneInput?.addEventListener('input',()=>{phoneInput.value=maskPhone(phoneInput.value);});
  function persist(){
    saveCheckout({
      name:nameInput?.value?.trim()||'',
      cpf:onlyDigits(cpfInput?.value||''),
      email:sanitizeEmail(emailInput?.value)||'',
      phone:onlyDigits(phoneInput?.value||'')
    });
  }
  [nameInput,cpfInput,emailInput,phoneInput].forEach(el=>el?.addEventListener('input',persist));
  continueBtn.addEventListener('click',()=>{
    persist();
    const cart=loadCart();
    const data=loadCheckout();
    if(!cart.length){ alert('Seu carrinho está vazio.'); return; }
    if(!data.name){ alert('Preencha seu nome.'); nameInput?.focus(); return; }
    if(onlyDigits(data.cpf).length!==11){ alert('Preencha um CPF válido com 11 dígitos.'); cpfInput?.focus(); return; }
    if(!data.email){ alert('Preencha seu email.'); emailInput?.focus(); return; }
    if(!isValidEmail(data.email)){ alert('Preencha um email válido.'); emailInput?.focus(); return; }
    if(onlyDigits(data.phone).length < 10){ alert('Preencha um telefone válido com DDD.'); phoneInput?.focus(); return; }
    window.location.href='checkout.html';
  });
}
initCheckoutForm();
