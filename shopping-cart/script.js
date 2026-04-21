const PRODUCTS = [
  {id: 'p1', name: 'Comfy Sneakers', price: 4999, img: 'https://imgs.search.brave.com/1Ixm5u3Jbk66UlChsaN7BUbzHYQanlu9uUOU17X87jg/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZXMudW5zcGxhc2gu/Y29tL3Bob3RvLTE2/OTUwNzM2MjEwODYt/YWE2OTJiYzMyYTNk/P2ZtPWpwZyZxPTYw/Jnc9MzAwMCZhdXRv/PWZvcm1hdCZmaXQ9/Y3JvcCZpeGxpYj1y/Yi00LjEuMCZpeGlk/PU0zd3hNakEzZkRC/OE1IeHpaV0Z5WTJo/OE9IeDhibWxyWlNV/eU1ITm9iMlY4Wlc1/OE1IeDhNSHg4ZkRB/PQ'},
  {id: 'p2', name: 'Classic Watch', price: 10999, img: 'https://imgs.search.brave.com/wbdA08tCGDgdPHsBkhZ4UHCyzikft7S08ZYdjfgblL0/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93d3cu/dGlzc290d2F0Y2hl/cy5jb20vZHcvaW1h/Z2UvdjIvQktLRF9Q/UkQvb24vZGVtYW5k/d2FyZS5zdGF0aWMv/LS9TaXRlcy1UaXNz/b3QtQ2F0YWxvZ3Vl/L2RlZmF1bHQvZHc4/NmFlOTgxOC9wcm9k/dWN0LXBpY3R1cmVz/LzFkMjgxM2JiLTA0/M2ItNDZlMC1iNzE0/LWZkMmViNzZkZGVl/Y19UMTI5LTQxMC0x/Ni0wMTMtMDBfc2hh/ZG93LnBuZz9zbT1m/aXQmc3c9NDUwJnNo/PTQ1MCxncmF2aXR5/PWNlbnRlcg'},
  {id: 'p3', name: 'Sunglasses', price: 3199, img: 'https://imgs.search.brave.com/dKbf_qUsbf1MyVZeHFaFr1T5u3qM-Xq2sY_mDDDZHgU/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9ya3Vt/YXIuaW4vY2RuL3No/b3AvZmlsZXMvMl9i/OWFiMWQ2OC1lOTRl/LTQxYWEtODBkMi02/NTAzNzIxNWQ4NmQu/cG5nP3Y9MTc1NzE4/OTE2MCZ3aWR0aD04/MzQ'},
  {id: 'p4', name: 'Backpack', price: 6499, img: 'https://imgs.search.brave.com/S_eVG1FHSaij76SArMUt9gDfCaHv6R0AH6U9acAqjcs/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly93d3cu/dHJhZGVpbm4uY29t/L2gvMTQyMjgvMTQy/MjgzNzcwL3N1cGVy/ZHJ5LW91dGRvb3It/MjhsLWJhY2twYWNr/LndlYnA'},
  {id: 'p5', name: 'Wireless Headphones', price: 12499, img: 'https://imgs.search.brave.com/wMga0D3l7KnYEnrf1E29PDbeBPXNukxphNwtP4UZZVk/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9jZG4u/bW9zLmNtcy5mdXR1/cmVjZG4ubmV0L0xI/TmdmRkJzcDdkeGQ2/MzlQZ3Z0UlAuanBn'},
  {id: 'p6', name: 'Coffee Mug', price: 1199, img: 'https://imgs.search.brave.com/fCYle4-3ck8jVaS3Rwv4WAx1MUR26ieFpPUF8QgCoVM/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9zbGVl/cHlvd2wuY28vY2Ru/L3Nob3AvZmlsZXMv/R3JvdW5kX2NvZmZl/ZV9tdWdfMV80MDB4/LmpwZz92PTE3MjAx/NzUzNDk'}
];

function formatPrice(amount){
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

const USERS_KEY = 'se_users';
const CURRENT_USER_KEY = 'se_currentUser';
const cartKeyFor = (username)=> username? `se_cart_${username}` : 'se_cart_guest';

function getUsers(){ return JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); }
function saveUsers(users){ localStorage.setItem(USERS_KEY, JSON.stringify(users)); }

function registerUser({username, email, password}){
  const users = getUsers();
  if(users[username]) return {ok:false, message:'Username already taken'};
  users[username] = {email, password};
  saveUsers(users);
  return {ok:true};
}
function loginUser({username,password}){
  const users = getUsers();
  if(!users[username] || users[username].password !== password) return {ok:false, message:'Invalid credentials'};
  localStorage.setItem(CURRENT_USER_KEY, username);
  const guest = JSON.parse(localStorage.getItem(cartKeyFor(null)) || '{}');
  if(Object.keys(guest).length){
    const userCart = JSON.parse(localStorage.getItem(cartKeyFor(username)) || '{}');
    const merged = {...userCart};
    for(const [pid,qty] of Object.entries(guest)) merged[pid] = (merged[pid] || 0) + qty;
    localStorage.setItem(cartKeyFor(username), JSON.stringify(merged));
    localStorage.removeItem(cartKeyFor(null));
  }
  return {ok:true};
}
function logout(){ localStorage.removeItem(CURRENT_USER_KEY); updateNav(); }
function currentUser(){ return localStorage.getItem(CURRENT_USER_KEY); }

function addToCart(productId, qty=1){
  const user = currentUser();
  const key = cartKeyFor(user);
  const cart = JSON.parse(localStorage.getItem(key) || '{}');
  cart[productId] = (cart[productId] || 0) + qty;
  localStorage.setItem(key, JSON.stringify(cart));
  updateNav();
}
function setCartItem(productId, quantity){
  const user = currentUser();
  const key = cartKeyFor(user);
  const cart = JSON.parse(localStorage.getItem(key) || '{}');
  if(quantity <= 0) delete cart[productId]; else cart[productId] = quantity;
  localStorage.setItem(key, JSON.stringify(cart));
  updateNav();
}
function getCart(){ const user = currentUser(); return JSON.parse(localStorage.getItem(cartKeyFor(user)) || '{}'); }
function clearCart(){ const user = currentUser(); localStorage.removeItem(cartKeyFor(user)); updateNav(); }

/* UI helpers */
const toastEl = ()=>document.getElementById('toast');
function showToast(message, timeout=2000){
  const t = toastEl(); if(!t) return;
  t.textContent = message; t.classList.add('show'); t.classList.remove('hidden');
  clearTimeout(t._timeout);
  t._timeout = setTimeout(()=>{ t.classList.remove('show'); t.classList.add('hidden'); }, timeout);
}
const debounce = (fn, ms=250)=>{ let t; return (...args)=>{ clearTimeout(t); t = setTimeout(()=>fn(...args), ms); }; };

/* Rendering */
function renderProducts(filterText = '', sort='default'){
  const grid = document.getElementById('product-grid'); if(!grid) return;
  let list = PRODUCTS.filter(p => p.name.toLowerCase().includes(filterText.toLowerCase()));
  if(sort === 'price-asc') list.sort((a,b)=>a.price-b.price);
  if(sort === 'price-desc') list.sort((a,b)=>b.price-a.price);
  grid.innerHTML = list.map(p=>{
    const rating = (Math.random()*1.5 + 3.5).toFixed(1);
    return `
      <article class="product-card fade-in" data-id="${p.id}" tabindex="0">
        <div class="product-media"><img src="${p.img}" alt="${p.name}"></div>
        <div class="product-body">
          <h3 class="product-title">${p.name}</h3>
          <div class="product-meta"><div class="rating">★ ${rating}</div><div class="product-price">${formatPrice(p.price)}</div></div>
          <div class="card-actions">
            <button class="btn icon" data-action="add" aria-label="Add ${p.name} to cart">➕ Add</button>
            <button class="btn ghost" data-action="details" aria-label="View details for ${p.name}">Details</button>
          </div>
        </div>
      </article>`
  }).join('');
}

function renderCart(){
  const listEl = document.getElementById('cart-list');
  const subtotalEl = document.getElementById('cart-subtotal');
  const checkoutBtn = document.getElementById('checkout-btn');
  if(!listEl) return;
  const cart = getCart(); const entries = Object.entries(cart);
  if(entries.length === 0){ listEl.innerHTML = '<p class="muted">Your cart is empty.</p>'; subtotalEl.textContent = formatPrice(0); if(checkoutBtn) checkoutBtn.disabled = true; updateNav(); return; }
  let subtotal = 0;
  listEl.innerHTML = entries.map(([pid,qty])=>{
    const prod = PRODUCTS.find(p=>p.id===pid) || {name:'Unknown',price:0,img:''};
    subtotal += prod.price * qty;
    return `
      <div class="cart-row" data-id="${pid}">
        <img src="${prod.img}" alt="${prod.name}">
        <div style="flex:1">
          <div style="font-weight:700">${prod.name}</div>
          <div class="muted">${formatPrice(prod.price)} each</div>
        </div>
        <input class="qty-input" type="number" min="0" value="${qty}" aria-label="Quantity for ${prod.name}">
        <div style="min-width:100px;text-align:right">${formatPrice(prod.price*qty)}</div>
        <button class="btn small" data-action="remove">Remove</button>
      </div>`
  }).join('');

  // Coupons
  const couponCode = (document.getElementById('coupon') && document.getElementById('coupon').value.trim().toUpperCase()) || '';
  let discount = 0;
  if(couponCode === 'SAVE10'){ discount = 0.10; }
  const discountAmount = subtotal * discount;
  const final = subtotal - discountAmount;
  subtotalEl.textContent = discount ? `${formatPrice(final)} (saved ${formatPrice(discountAmount)})` : `${formatPrice(subtotal)}`;

  if(checkoutBtn) checkoutBtn.disabled = false;
}

/* Navigation and UI wiring */
function updateNav(){
  const user = currentUser();
  const navUser = document.getElementById('nav-user');
  const navLogin = document.getElementById('nav-login');
  const navRegister = document.getElementById('nav-register');
  const navLogout = document.getElementById('nav-logout');
  const cartCountEls = document.querySelectorAll('.cart-count');
  const cart = getCart();
  const count = Object.values(cart).reduce((s,n)=>s+n,0);

  cartCountEls.forEach(el=>el.textContent = count);
  if(user){
    if(navUser) navUser.textContent = user.charAt(0).toUpperCase();
    if(navLogin) navLogin.classList.add('hidden');
    if(navRegister) navRegister.classList.add('hidden');
    if(navLogout) navLogout.classList.remove('hidden');
  }else{
    if(navUser) navUser.textContent = '';
    if(navLogin) navLogin.classList.remove('hidden');
    if(navRegister) navRegister.classList.remove('hidden');
    if(navLogout) navLogout.classList.add('hidden');
  }
}

/* Global behaviors */
document.addEventListener('DOMContentLoaded', ()=>{
  updateNav();

  const headerSearch = document.getElementById('header-search');
  const catalogSearch = document.getElementById('search');
  const doSearch = debounce((value)=>{
    if(catalogSearch) catalogSearch.value = value;
    renderProducts(value, document.getElementById('sort') ? document.getElementById('sort').value : 'default');
  }, 250);
  if(headerSearch) headerSearch.addEventListener('input', (e)=> doSearch(e.target.value));
  if(catalogSearch){
    const deb = debounce((e)=> renderProducts(e.target.value, document.getElementById('sort').value), 250);
    catalogSearch.addEventListener('input', deb);
  }

  const grid = document.getElementById('product-grid');
  if(grid){
    renderProducts();
    const sortEl = document.getElementById('sort');
    if(sortEl) sortEl.addEventListener('change', ()=> renderProducts(document.getElementById('search').value, sortEl.value));
    grid.addEventListener('click', (e)=>{
      const action = e.target.dataset.action;
      if(!action) return;
      const card = e.target.closest('.product-card');
      const id = card && card.dataset.id;
      if(action === 'add'){
        addToCart(id);
        updateNav();
        const prod = PRODUCTS.find(p=>p.id===id);
        showToast(`Added ${prod.name} to cart`);
      }
      if(action === 'details'){
        const prod = PRODUCTS.find(p=>p.id===id);
        alert(`${prod.name}\n\nPrice: ${formatPrice(prod.price)}\n\nThis is a demo quick view.`);
      }
    });
  }

  // Strict client-side validation for registration
  function validateRegister(username, email, password, pwc) {
    const msg = [];
    if(!username || username.length < 3 || !/^\w+$/.test(username)) msg.push('Username must be at least 3 characters and contain only letters, numbers, or underscores.');
    if(!email || !/^\S+@\S+\.\S+$/.test(email)) msg.push('Enter a valid email address.');
    if(!password || password.length < 6) msg.push('Password must be at least 6 characters.');
    if(password && (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password))) msg.push('Password must contain uppercase, lowercase, and a number.');
    if(password !== pwc) msg.push('Passwords do not match.');
    return msg;
  }

  const regForm = document.getElementById('register-form');
  if(regForm){
    regForm.addEventListener('submit', (ev)=>{
      ev.preventDefault();
      const username = document.getElementById('reg-username').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const pwc = document.getElementById('reg-password-confirm').value;
      const msgEl = document.getElementById('reg-message');
      msgEl.textContent = '';
      const errors = validateRegister(username, email, password, pwc);
      if(errors.length){ msgEl.textContent = errors.join(' '); return; }
      const res = registerUser({username,email,password});
      if(!res.ok){msgEl.textContent = res.message; return}
      loginUser({username,password}); updateNav();
      showToast(`Welcome, ${username}!`);
      setTimeout(()=>location.href='index.html',700);
    });
  }

  // Strict client-side validation for login
  function validateLogin(username, password) {
    const msg = [];
    if(!username) msg.push('Username is required.');
    if(!password) msg.push('Password is required.');
    return msg;
  }

  const loginForm = document.getElementById('login-form');
  if(loginForm){
    loginForm.addEventListener('submit', (ev)=>{
      ev.preventDefault();
      const username = document.getElementById('login-username').value.trim();
      const password = document.getElementById('login-password').value;
      const msgEl = document.getElementById('login-message'); msgEl.textContent = '';
      const errors = validateLogin(username, password);
      if(errors.length){ msgEl.textContent = errors.join(' '); return; }
      const res = loginUser({username,password});
      if(!res.ok){msgEl.textContent = res.message; return}
      updateNav(); showToast(`Welcome back, ${username}!`);
      setTimeout(()=>location.href='index.html',700);
    });
  }

  const cartList = document.getElementById('cart-list');
  if(cartList){
    renderCart();
    cartList.addEventListener('input', (e)=>{
      if(e.target.classList.contains('qty-input')){
        const row = e.target.closest('.cart-row'); const id = row.dataset.id; const val = parseInt(e.target.value) || 0;
        setCartItem(id, val); renderCart();
      }
    });
    cartList.addEventListener('click', (e)=>{
      if(e.target.dataset.action === 'remove'){
        const id = e.target.closest('.cart-row').dataset.id; setCartItem(id, 0); renderCart(); showToast('Removed from cart');
      }
    });
    const checkoutBtn = document.getElementById('checkout-btn');
    if(checkoutBtn) checkoutBtn.addEventListener('click', ()=>{
      if(!currentUser()){ if(!confirm('You are not logged in. Continue to checkout as guest?')) return }
      showToast('Checkout successful — thank you!'); clearCart(); renderCart();
    });
    const coupon = document.getElementById('coupon'); if(coupon) coupon.addEventListener('input', debounce(()=> renderCart(), 250));
  }

  document.addEventListener('click', (e)=>{
    const t = e.target; if(t.classList && t.classList.contains('pwd-toggle')){
      const target = document.getElementById(t.dataset.target);
      if(!target) return;
      if(target.type === 'password'){ target.type = 'text'; t.textContent = 'Hide'; t.setAttribute('aria-label','Hide password'); }
      else { target.type = 'password'; t.textContent = 'Show'; t.setAttribute('aria-label','Show password'); }
    }
  });

  const navLogin = document.getElementById('nav-login'); if(navLogin) navLogin.addEventListener('click', ()=> location.href = 'login.html');
  const navRegister = document.getElementById('nav-register'); if(navRegister) navRegister.addEventListener('click', ()=> location.href = 'register.html');
  const navLogout = document.getElementById('nav-logout'); if(navLogout) navLogout.addEventListener('click', ()=>{ logout(); showToast('Signed out'); setTimeout(()=>location.href='index.html', 250); });

  window.addEventListener('storage', ()=> updateNav());
});
