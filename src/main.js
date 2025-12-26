import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://amdakryudblsjhoibemy.supabase.co'
const supabaseKey = 'sb_publishable_aW14OGWZ7BcD_XxR4k1qrw_hnRWfxvm' 
const supabase = createClient(supabaseUrl, supabaseKey)

let tumUrunler = [];
const menuContainer = document.querySelector('#menu-container');
const filtreButonlari = document.querySelectorAll('.filter-btn');
const urlParams = new URLSearchParams(window.location.search);
const cafeSlug = urlParams.get('cafe') || 'bizim-kafe'; 

function splashEkraniniKapat() {
  const splash = document.getElementById('splash-screen');
  if (splash) {
    splash.classList.add('splash-hidden');
    setTimeout(() => { splash.style.display = 'none'; }, 800);
  }
}

// YAN MENÜ KONTROLÜ (MEHMET CHEF İÇİN)
window.toggleBranches = function() {
  const overlay = document.getElementById('branch-overlay');
  if (overlay) {
    if (overlay.style.display === 'flex') {
      overlay.style.display = 'none';
      document.body.style.overflow = 'auto';
    } else {
      overlay.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
  }
}

async function uygulamayiBaslat() {
  const hasVisited = sessionStorage.getItem('mc_visited');
  const splash = document.getElementById('splash-screen');
  if (hasVisited && splash) splash.style.display = 'none';

  try {
    const { data: cafe, error: cafeError } = await supabase
      .from('cafes').select('*').eq('slug', cafeSlug).single();

    if (cafeError || !cafe) {
      splashEkraniniKapat();
      return;
    }

    // Elementleri Seç
    const brandTag = document.querySelector('.brand-tag-container');
    const headerElement = document.querySelector('.header');
    const orderLine = document.querySelector('.top-order-line');
    const hamburgerBtn = document.getElementById('branch-menu-btn');

    // --- MUSTAFA COFFEE ÖZEL (ASİL SİYAH & TEMİZLİK) ---
    if (cafeSlug !== 'mehmet-chef') {
        document.body.classList.add('mustafa-coffee-mode');
        
        // Mehmet Chef bileşenlerini temizle
        if (brandTag) brandTag.style.display = 'none';
        if (orderLine) orderLine.style.display = 'none';
        if (hamburgerBtn) hamburgerBtn.style.display = 'none'; // Mustafa'da SideBar'ı tamamen gizle
        if (filtreButonlari) filtreButonlari.forEach(b => b.style.display = 'none');
        
        if (headerElement) {
            headerElement.innerHTML = `
                <div class="minimal-wrapper">
                    <h1 class="minimal-logo">QR MENÜ</h1>
                    <div class="minimal-divider"></div>
                    <p class="minimal-powered">AYG YAZILIM</p>
                </div>
            `;
        }
        
        if (menuContainer) menuContainer.innerHTML = ''; 
        splashEkraniniKapat();
        return; 
    }

    // --- MEHMET CHEF (ORİJİNAL YAPI KORUNDU) ---
    document.body.classList.remove('mustafa-coffee-mode');
    document.getElementById('cafe-name').textContent = cafe.name; 
    
    const sloganElement = document.getElementById('cafe-slogan');
    if (sloganElement) sloganElement.innerText = "Ekmek Arası Serpme Kahvaltıcı";
    
    document.body.classList.add('mehmet-chef-theme');

    // Mehmet Chef'te butonları ve yan menüyü geri getir/göster
    if (hamburgerBtn) hamburgerBtn.style.display = 'flex';
    if (orderLine) orderLine.style.display = 'block';
    if (brandTag) brandTag.style.display = 'flex';
    if (filtreButonlari) filtreButonlari.forEach(b => b.style.display = 'inline-block');

    const { data: urunler } = await supabase.from('menu_items').select('*').eq('cafe_id', cafe.id);
    tumUrunler = urunler || [];
    
    const baslangicListesi = tumUrunler.filter(u => u.category === 'Yemekler');
    menuyuGoster(baslangicListesi);

  } catch (err) {
    console.error("Hata:", err);
  } finally {
    if (!hasVisited) {
      sessionStorage.setItem('mc_visited', 'true');
      setTimeout(splashEkraniniKapat, 2000);
    } else { splashEkraniniKapat(); }
  }
}

function menuyuGoster(liste) {
  if (!menuContainer) return;
  menuContainer.innerHTML = '';
  
  const siraliListe = [...liste].sort((a, b) => {
    const oncelikliUrunler = ['MEHMET CHEF MİX', 'PATSO'];
    const aOncelikli = oncelikliUrunler.includes(a.name.toUpperCase());
    const bOncelikli = oncelikliUrunler.includes(b.name.toUpperCase());
    if (aOncelikli && !bOncelikli) return -1;
    if (!aOncelikli && bOncelikli) return 1;
    return 0;
  });

  siraliListe.forEach(item => {
    let fiyatMetni = `${item.price} TL`; 
    let fiyatGosterilsinMi = true;
    let aciklama = item.description || '';

    // Ayran Özel Fiyatlandırma
    if (item.name.toUpperCase() === 'AYRAN') {
        aciklama = `Bol köpüklü, serinletici lezzet.<br>
        <div style="margin-top:10px; border-top:1px solid #eee; padding-top:8px; display:flex; flex-direction:column; gap:4px;">
          <span style="display:flex; justify-content:space-between; font-size:0.85rem;">
            <b>Küçük Boy:</b> <span style="color:#1a1a1a; font-weight:700;">30 TL</span>
          </span>
          <span style="display:flex; justify-content:space-between; font-size:0.85rem;">
            <b>Büyük Boy:</b> <span style="color:#1a1a1a; font-weight:700;">40 TL</span>
          </span>
        </div>`;
        fiyatGosterilsinMi = false; 
    }

    // Stok Kontrolü
    let stokRozeti = "";
    const stoktakiUrunler = ['MEHMET CHEF MİX', 'PATSO', 'ET CANAVARI', 'PEYNİR SEVER', 'AYRAN']; 
    if (item.category === 'Yemekler' && !stoktakiUrunler.includes(item.name.toUpperCase())) {
        stokRozeti = '<div class="out-of-stock-badge">STOKTA YOK</div>';
    }

    if (aciklama.includes('(Not:')) {
      aciklama = aciklama.replace('(Not:', '<span class="not-text">(Not:').replace(')', ')</span>');
    }

    const card = document.createElement('div');
    card.className = 'menu-card';
    card.innerHTML = `
        <div class="card-image">${stokRozeti}<img src="/${item.image_url}" alt="${item.name}"></div>
        <div class="card-content">
          <h3 class="item-name">${item.name}</h3>
          <p class="item-description">${aciklama}</p>
          ${fiyatGosterilsinMi ? `<div class="price">${fiyatMetni}</div>` : ''}
        </div>`;
    menuContainer.appendChild(card);
  });
}

filtreButonlari.forEach(buton => {
  buton.addEventListener('click', () => {
    filtreButonlari.forEach(b => b.classList.remove('active'));
    buton.classList.add('active');
    const cat = buton.getAttribute('data-category');
    const filtrelenmisListe = tumUrunler.filter(u => u.category === cat);
    menuyuGoster(filtrelenmisListe);
  });
});

uygulamayiBaslat();