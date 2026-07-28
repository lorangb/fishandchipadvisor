/* ===== FISH & CHIP ADVISOR v1 ===== */

document.addEventListener('DOMContentLoaded', function() {

// ---- Footer Year ----
var fy = document.getElementById('footerYear');
if (fy) fy.textContent = new Date().getFullYear();

// ---- Mobile Menu ----
var hamburger = document.getElementById('hamburger');
var navOverlay = document.getElementById('navOverlay');
function closeMenu() {
  if (hamburger) hamburger.classList.remove('active');
  if (navOverlay) navOverlay.classList.remove('open');
  document.body.style.overflow = '';
}
if (hamburger && navOverlay) {
  hamburger.addEventListener('click', function() {
    var isOpen = navOverlay.classList.contains('open');
    if (isOpen) { closeMenu(); }
    else {
      hamburger.classList.add('active');
      navOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  });
  navOverlay.querySelectorAll('a').forEach(function(link) {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      closeMenu();
      var target = document.querySelector(link.getAttribute('href'));
      if (target) {
        setTimeout(function() { target.scrollIntoView({ behavior: 'smooth' }); }, 300);
      }
    });
  });
}

// ---- Animate category bars on scroll ----
function animateBars() {
  var fills = document.querySelectorAll('.cat-fill:not(.animated)');
  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        var fill = entry.target;
        var w = fill.getAttribute('data-width');
        if (w) {
          setTimeout(function() { fill.style.width = w; }, 200);
        }
        fill.classList.add('animated');
        observer.unobserve(fill);
      }
    });
  }, { threshold: 0.3 });
  fills.forEach(function(f) {
    var w = f.style.width;
    if (w) {
      f.setAttribute('data-width', w);
      f.style.width = '0%';
    }
    observer.observe(f);
  });
}

// ---- Render Helpers ----
function catBar(label, score, cssClass) {
  var pct = score * 10;
  return '<div class="cat">'
    + '<span class="cat-label">' + label + '</span>'
    + '<div class="cat-bar-track"><div class="cat-fill ' + cssClass + '" style="width:' + pct + '%"></div></div>'
    + '<span class="cat-score">' + score + '</span>'
    + '</div>';
}

function renderFullCard(shop) {
  var medal = '';
  var rank = TOP_SHOPS.indexOf(shop) + 1;
  if (rank === 1) medal = '&#127942; ';
  else if (rank === 2) medal = '&#129352; ';
  else if (rank === 3) medal = '&#129353; ';

  return '<div class="featured-card">'
    + '<div class="featured-header">'
    + '<div class="featured-name">'
    + '<h3>' + medal + shop.name + '</h3>'
    + '<div class="featured-location">' + shop.location + ' &middot; ' + shop.region + ', ' + shop.country + '</div>'
    + '</div>'
    + '<div class="featured-score">' + shop.overall.toFixed(1) + '<span>/10</span></div>'
    + '</div>'
    + '<div class="cat-bars">'
    + catBar('Fish Quality', shop.fish_quality, 'fish')
    + catBar('Crispiness', shop.crispiness, '')
    + catBar('Fry Quality', shop.fry_quality, 'fry')
    + catBar('Tartar Sauce', shop.tartar_sauce, 'sauce')
    + catBar('Malt Vinegar', shop.malt_vinegar || 0, 'vinegar')
    + catBar('360 Experience', shop.experience_360, 'exp')
    + catBar('Overall', shop.overall, 'overall')
    + '</div>'
    + '<div class="featured-verdict">'
    + '<blockquote>' + shop.verdict_short + '</blockquote>'
    + '<p>' + shop.verdict + '</p>'
    + '</div>'
    + '<div class="featured-ambiance">'
    + '<h4>The Ambiance</h4>'
    + '<p>' + (shop.ambiance_vibe || 'No ambiance data yet.') + '</p>'
    + '<div class="ambiance-extra"><strong>Staff hotness rating:</strong> ' + (shop.staff_hotness || '?') + '/10 &middot; <strong>Best for:</strong> ' + (shop.best_for || 'N/A') + '</div>'
    + '</div>'
    + '<div class="featured-meta">'
    + '<span><strong>Price:</strong> ' + (shop.price_range || 'N/A') + '</span>'
    + '<span><strong>Type:</strong> ' + (shop.type || 'N/A') + '</span>'
    + '<span><strong>Pro tip:</strong> ' + (shop.pro_tip || 'N/A') + '</span>'
    + (shop.web ? '<span class="meta-link"><a href="' + shop.web + '" target="_blank" rel="noopener" class="btn btn-primary btn-small">&#8599; Visit Website</a></span>' : '')
    + '<span>' + (shop.tags || []).map(function(t) { return '<span class="tag">#' + t + '</span>'; }).join(' ') + '</span>'
    + '</div>'
    + '</div>';
}

function renderGridCard(shop) {
  return '<div class="grid-card">'
    + '<div class="gc-header">'
    + '<div class="gc-name"><h3>' + shop.name + '</h3><div class="gc-location">' + shop.location + '</div></div>'
    + '<div class="gc-score">' + shop.overall.toFixed(1) + '<small>/10</small></div>'
    + '</div>'
    + '<div class="gc-verdict">' + shop.verdict_short + '</div>'
    + '<div class="gc-quickstats"><span>Malt vinegar: ' + (shop.malt_vinegar || '?') + '/10</span><span>Staff: ' + (shop.staff_hotness || '?') + '/10</span></div>'
    + '<div class="gc-tags">'
    + (shop.tags || []).map(function(t) { return '<span class="gc-tag">#' + t + '</span>'; }).join(' ')
    + '</div>'
    + (shop.web ? '<a href="' + shop.web + '" target="_blank" rel="noopener" class="gc-link">&#8599; Visit Website</a>' : '')
    + '<a href="#shop-' + shop.id + '" class="gc-link shop-expand-link" data-id="' + shop.id + '">Read full review &rarr;</a>'
    + '</div>';
}

function renderLBRow(shop, i) {
  var rank = i + 1;
  var medalHtml = '';
  if (rank === 1) medalHtml = '<span class="lb-medal">&#127942;</span>';
  else if (rank === 2) medalHtml = '<span class="lb-medal">&#129352;</span>';
  else if (rank === 3) medalHtml = '<span class="lb-medal">&#129353;</span>';

  var cls = '';
  if (rank === 1) cls = ' lb-row lb-1';
  else if (rank === 2) cls = ' lb-row lb-2';
  else if (rank === 3) cls = ' lb-row lb-3';
  else cls = ' lb-row';

  return '<div class="' + cls + '">'
    + '<span class="lb-rank">' + medalHtml + ' ' + rank + '</span>'
    + '<span class="lb-name">' + shop.name + '<small>' + shop.location + '</small></span>'
    + '<span class="lb-region">' + shop.region + '</span>'
    + '<span class="lb-score">' + shop.overall.toFixed(1) + '</span>'
    + '</div>';
}

// ---- Homepage ----
var homeStats = document.getElementById('homeStats');
var topRatedCard = document.getElementById('topRatedCard');
var homeLeaderboard = document.getElementById('homeLeaderboard');

if (homeStats) {
  var regions = [...new Set(SHOPS.map(function(s) { return s.region; }))];
  var countries = [...new Set(SHOPS.map(function(s) { return s.country; }))];
  homeStats.innerHTML = ''
    + '<div class="stat"><span class="stat-number">' + SHOPS.length + '</span><span class="stat-label">Chippies Rated</span></div>'
    + '<div class="stat"><span class="stat-number">' + regions.length + '</span><span class="stat-label">Regions</span></div>'
    + '<div class="stat"><span class="stat-number">' + countries.length + '</span><span class="stat-label">Countries</span></div>';
}

if (topRatedCard && TOP_SHOPS.length > 0) {
  topRatedCard.innerHTML = renderFullCard(TOP_SHOPS[0]);
}

if (homeLeaderboard) {
  var lbHtml = '<div class="lb-row lb-header">'
    + '<span>#</span><span>Name</span><span>Region</span><span>Score</span>'
    + '</div>';
  TOP_SHOPS.forEach(function(shop, i) {
    lbHtml += renderLBRow(shop, i);
  });
  // Empty rows for next slots
  for (var e = TOP_SHOPS.length; e < 10; e++) {
    var r = e + 1;
    lbHtml += '<div class="lb-row lb-row-empty">'
      + '<span class="lb-rank">' + r + '</span>'
      + '<span class="lb-name">Got a tip? <a href="mailto:fish@fishandchipadvisor.com">Email us</a></span>'
      + '<span class="lb-region">-</span>'
      + '<span class="lb-score">-</span>'
      + '</div>';
  }
  homeLeaderboard.innerHTML = lbHtml;
}

// ---- Reviews Page ----
var reviewsGrid = document.getElementById('reviewsGrid');
var filterSearch = document.getElementById('filterSearch');
var filterRegion = document.getElementById('filterRegion');
var filterCountry = document.getElementById('filterCountry');
var filterSort = document.getElementById('filterSort');
var filterCount = document.getElementById('filterCount');
var filterReset = document.getElementById('filterReset');

function renderReviewsPage() {
  if (!reviewsGrid) return;

  var search = filterSearch ? filterSearch.value.toLowerCase().trim() : '';
  var region = filterRegion ? filterRegion.value : '';
  var country = filterCountry ? filterCountry.value : '';
  var sort = filterSort ? filterSort.value : 'top';

  var filtered = SHOPS.slice();

  if (search) {
    filtered = filtered.filter(function(s) {
      return s.name.toLowerCase().indexOf(search) !== -1
        || s.location.toLowerCase().indexOf(search) !== -1
        || s.region.toLowerCase().indexOf(search) !== -1
        || s.tags.some(function(t) { return t.indexOf(search) !== -1; });
    });
  }
  if (region) {
    filtered = filtered.filter(function(s) { return s.region === region; });
  }
  if (country) {
    filtered = filtered.filter(function(s) { return s.country === country; });
  }
  if (sort === 'top') {
    filtered.sort(function(a, b) { return b.overall - a.overall; });
  } else if (sort === 'bottom') {
    filtered.sort(function(a, b) { return a.overall - b.overall; });
  } else if (sort === 'a-z') {
    filtered.sort(function(a, b) {
      var n = a.name.localeCompare(b.name);
      return n !== 0 ? n : b.overall - a.overall;
    });
  } else if (sort === 'z-a') {
    filtered.sort(function(a, b) {
      var n = b.name.localeCompare(a.name);
      return n !== 0 ? n : b.overall - a.overall;
    });
  }

  var html = '';
  if (filtered.length === 0) {
    html = '<div class="grid-card" style="grid-column: 1 / -1; text-align: center; padding: 60px;">'
      + '<p style="font-size: 1.2rem; color: var(--gray);">No chippies match that filter. Try something different.</p>'
      + '</div>';
  } else {
    filtered.forEach(function(s) {
      html += renderGridCard(s);
    });
  }
  reviewsGrid.innerHTML = html;

  if (filterCount) {
    filterCount.innerHTML = '<strong>' + filtered.length + '</strong> of <strong>' + SHOPS.length + '</strong> chippies';
  }

  // Attach expand links
  document.querySelectorAll('.shop-expand-link').forEach(function(link) {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      var id = link.getAttribute('data-id');
      var shop = SHOPS.find(function(s) { return s.id === id; });
      if (shop) {
        showShopDetail(shop);
      }
    });
  });
}

// ---- Populate filter dropdowns ----
function populateFilters() {
  if (filterRegion) {
    REGIONS.forEach(function(r) {
      filterRegion.innerHTML += '<option value="' + r.replace(/"/g, '&quot;') + '">' + r + '</option>';
    });
  }
  if (filterCountry) {
    COUNTRIES.forEach(function(c) {
      filterCountry.innerHTML += '<option value="' + c.replace(/"/g, '&quot;') + '">' + c + '</option>';
    });
  }
}

// ---- Shop detail modal ----
function showShopDetail(shop) {
  var overlay = document.createElement('div');
  overlay.className = 'shop-overlay';
  overlay.innerHTML = '<div class="shop-modal">'
    + '<button class="shop-modal-close" id="shopModalClose">&times;</button>'
    + renderFullCard(shop)
    + '</div>';

  overlay.style.cssText = 'position:fixed;inset:0;z-index:200;background:rgba(11,29,58,0.85);display:flex;align-items:center;justify-content:center;padding:24px;overflow-y:auto;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);';
  var modal = overlay.querySelector('.shop-modal');
  modal.style.cssText = 'background:var(--cream);border-radius:16px;max-width:800px;width:100%;max-height:90vh;overflow-y:auto;padding:32px;position:relative;';

  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  var closeBtn = document.getElementById('shopModalClose');
  if (closeBtn) {
    closeBtn.style.cssText = 'position:absolute;top:16px;right:20px;font-size:2rem;color:var(--gray);background:none;border:none;cursor:pointer;z-index:10;';
    closeBtn.addEventListener('click', function() {
      document.body.removeChild(overlay);
      document.body.style.overflow = '';
    });
  }
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) {
      document.body.removeChild(overlay);
      document.body.style.overflow = '';
    }
  });

  animateBars();
}

populateFilters();
renderReviewsPage();

if (filterSearch) filterSearch.addEventListener('input', renderReviewsPage);
if (filterRegion) filterRegion.addEventListener('change', renderReviewsPage);
if (filterCountry) filterCountry.addEventListener('change', renderReviewsPage);
if (filterSort) filterSort.addEventListener('change', renderReviewsPage);
if (filterReset) {
  filterReset.addEventListener('click', function() {
    if (filterSearch) filterSearch.value = '';
    if (filterRegion) filterRegion.value = '';
    if (filterCountry) filterCountry.value = '';
    if (filterSort) filterSort.value = 'top';
    renderReviewsPage();
  });
}

// Animate bars on home page load
setTimeout(animateBars, 500);

});