// Minimal static SPA using the original products data
const CATEGORIES = ['All','Kitchen','Accessories','Office','Home']
const PRODUCTS = [
  {id:1,name:'Arc Ceramic Mug',category:'Kitchen',price:38,emoji:'☕',rating:4.8,reviews:124,badge:'New',description:'Hand-thrown ceramic mug with a warm, matte finish.',features:['Dishwasher safe','12 oz capacity'],inStock:true},
  {id:2,name:'Canvas Tote Bag',category:'Accessories',price:52,oldPrice:68,emoji:'🎒',rating:4.7,reviews:89,badge:'Sale',description:'Heavyweight 16oz canvas with reinforced stitching.',features:['16oz canvas','Interior zip pocket'],inStock:true},
  {id:3,name:'Linen Desk Pad',category:'Office',price:44,emoji:'🖊️',rating:4.9,reviews:211,badge:'Popular',description:'Natural linen surface with a cork backing.',features:['60×30cm','Non-slip cork back'],inStock:true},
  {id:4,name:'Brass Pen Set',category:'Office',price:79,oldPrice:99,emoji:'✒️',rating:4.6,reviews:67,badge:'Sale',description:'Set of three weighted solid brass pens.',features:['Weighted brass','Refillable cartridges'],inStock:true},
  {id:5,name:'Cotton Throw Blanket',category:'Home',price:125,emoji:'🧣',rating:4.9,reviews:303,badge:'Bestseller',description:'Ultra-soft 100% organic cotton throw.',features:['100% organic cotton'],inStock:true},
  {id:6,name:'Ceramic Planter Set',category:'Home',price:65,oldPrice:80,emoji:'🪴',rating:4.7,reviews:142,badge:'Sale',description:'Set of three nested planters.',features:['3 sizes included'],inStock:true},
  {id:7,name:'Merino Wool Scarf',category:'Accessories',price:92,emoji:'🧤',rating:4.8,reviews:78,badge:null,description:'Lightweight merino wool wrap.',features:['100% merino wool'],inStock:true},
  {id:8,name:'Wooden Phone Stand',category:'Office',price:34,emoji:'📱',rating:4.5,reviews:196,badge:null,description:'Solid walnut stand.',features:['Solid walnut wood'],inStock:true},
  {id:9,name:'Glass Water Bottle',category:'Kitchen',price:28,oldPrice:36,emoji:'🍶',rating:4.6,reviews:389,badge:'Sale',description:'Borosilicate glass bottle with silicone sleeve.',features:['Borosilicate glass'],inStock:true},
  {id:10,name:'Soy Candle Set',category:'Home',price:46,emoji:'🕯️',rating:5.0,reviews:57,badge:'New',description:'Trio of hand-poured soy candles.',features:['100% soy wax'],inStock:true},
  {id:11,name:'Leather Card Holder',category:'Accessories',price:58,oldPrice:75,emoji:'💳',rating:4.7,reviews:93,badge:'Sale',description:'Full-grain vegetable-tanned leather.',features:['Full-grain leather'],inStock:true},
  {id:12,name:'Oak Serving Board',category:'Kitchen',price:82,emoji:'🪵',rating:4.9,reviews:168,badge:'Popular',description:'End-grain solid oak board.',features:['End-grain solid oak'],inStock:true}
]

// Simple utilities
function qs(sel) { return document.querySelector(sel) }
function qsa(sel) { return Array.from(document.querySelectorAll(sel)) }
function getCart() { try{ return JSON.parse(localStorage.getItem('volta_cart')||'[]') }catch{ return [] } }
function saveCart(c){ localStorage.setItem('volta_cart',JSON.stringify(c)); updateCartCount() }
function updateCartCount(){ const ct = getCart().reduce((s,i)=>s+i.qty,0); document.getElementById('cart-count').textContent = ct }

// Routing
function router(){ const hash = location.hash.replace(/^#\/|^#/,'') || '/'; const app = qs('#app');
  if(hash === '/' ){ renderHome(app); return }
  if(hash.startsWith('shop')) { renderShop(app); return }
  if(hash.startsWith('product/')){ const id = hash.split('/')[1]; renderProduct(app, id); return }
  if(hash.startsWith('cart')) { renderCart(app); return }
  renderNotFound(app)
}

// Components
function renderHome(container){ container.innerHTML = `
  <section class="hero page-enter">
    <h1 style="font-family:var(--font-head);font-size:28px">Considered goods for the everyday home</h1>
    <p class="small" style="margin-top:8px;color:var(--text2)">Curated objects built to last — shop our most loved pieces.</p>
  </section>
  <section style="margin-top:1rem">
    <h2 style="margin-bottom:8px">Featured</h2>
    <div class="grid">${PRODUCTS.slice(0,4).map(p=>cardHtml(p)).join('')}</div>
  </section>
`; attachCardHandlers() }

function renderShop(container){ const cats = CATEGORIES.map(c=>`<option value="${c}">${c}</option>`).join('')
  container.innerHTML = `
    <div class="controls">
      <input id="search" placeholder="Search products…" />
      <select id="category">${cats}</select>
      <select id="sort"><option value="default">Sort</option><option value="price-asc">Price ▲</option><option value="price-desc">Price ▼</option><option value="rating">Rating</option></select>
    </div>
    <div id="results" class="grid page-enter"></div>
  `
  const renderResults = ()=>{
    const search = qs('#search').value; const category = qs('#category').value; const sort = qs('#sort').value
    let list = PRODUCTS.slice()
    if(category && category!=='All') list = list.filter(p=>p.category===category)
    if(search) { const q=search.toLowerCase(); list = list.filter(p=>p.name.toLowerCase().includes(q)||p.description.toLowerCase().includes(q)) }
    if(sort==='price-asc') list.sort((a,b)=>a.price-b.price)
    if(sort==='price-desc') list.sort((a,b)=>b.price-a.price)
    if(sort==='rating') list.sort((a,b)=>b.rating-b.rating)
    qs('#results').innerHTML = list.map(p=>cardHtml(p)).join('')
    attachCardHandlers()
  }
  qs('#search').addEventListener('input', debounce(renderResults,250))
  qs('#category').addEventListener('change', renderResults)
  qs('#sort').addEventListener('change', renderResults)
  renderResults()
}

function renderProduct(container,id){ const p = PRODUCTS.find(x=>x.id==id); if(!p){ renderNotFound(container); return }
  container.innerHTML = `
    <div class="product-detail page-enter">
      <div>
        <div style="font-size:86px">${p.emoji}</div>
        <h2 style="margin-top:8px">${p.name}</h2>
        <div class="small">${p.reviews} reviews • ${p.rating} ★</div>
      </div>
      <div>
        <p style="color:var(--text2);margin-bottom:8px">${p.description}</p>
        <div style="margin-bottom:12px"><span class="price">$${p.price}</span> ${p.oldPrice?`<span class="small" style="text-decoration:line-through;margin-left:8px;color:var(--text2)">$${p.oldPrice}</span>`:''}</div>
        <button id="add-to-cart" class="btn">Add to cart</button>
      </div>
    </div>
  `
  qs('#add-to-cart').addEventListener('click',()=>{ addToCart(p); alert('Added to cart') })
}

function renderCart(container){ const cart = getCart(); if(cart.length===0){ container.innerHTML = `<div class="page-enter"><h2>Your cart is empty</h2><p class="small">Add items from the shop.</p></div>`; return }
  container.innerHTML = `
    <div class="page-enter">
      <h2>Cart</h2>
      <div>${cart.map(i=>`<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #222"><div><strong>${i.name}</strong><div class="small">$${i.price} × ${i.qty}</div></div><div><button data-id="${i.id}" class="btn remove">Remove</button></div></div>`).join('')}</div>
      <div style="margin-top:12px"><strong>Total: $${cart.reduce((s,i)=>s+i.price*i.qty,0)}</strong></div>
    </div>
  `
  qsa('.remove').forEach(b=>b.addEventListener('click', e=>{ const id=Number(e.target.dataset.id); const next=cart.filter(x=>x.id!==id); saveCart(next); renderCart(container) }))
}

function renderNotFound(container){ container.innerHTML = `<div class="page-enter"><h2>404</h2><p class="small">Page not found.</p></div>` }

function cardHtml(p){ return `
  <article class="card">
    <div class="card-emoji">${p.emoji}</div>
    <h3>${p.name}</h3>
    <div class="small">${p.category} • ${p.reviews} reviews</div>
    <div style="margin-top:8px"><span class="price">$${p.price}</span></div>
    <div style="margin-top:10px"><a href="#/product/${p.id}" class="btn">View</a> <button data-id="${p.id}" class="btn add" style="margin-left:6px">Add</button></div>
  </article>
` }

function attachCardHandlers(){ qsa('.add').forEach(b=>b.addEventListener('click', e=>{ const id=Number(e.target.dataset.id); const p=PRODUCTS.find(x=>x.id===id); addToCart(p); alert('Added to cart') })) }

function addToCart(product, qty=1){ const cart=getCart(); const exists = cart.find(i=>i.id===product.id); if(exists){ exists.qty += qty } else { cart.push({ id:product.id, name:product.name, price:product.price, qty}) } saveCart(cart) }

function debounce(fn,ms=200){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a),ms) }}

// Initial setup
window.addEventListener('hashchange', router)
window.addEventListener('load', ()=>{ updateCartCount(); router() })