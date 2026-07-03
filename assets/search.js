(function(){
  var INDEX = null;
  var input = document.getElementById('search-input');
  var results = document.getElementById('search-results');
  if(!input) return;

  var base = document.body.getAttribute('data-base') || '';

  fetch(base + 'assets/search-index.json').then(function(r){return r.json();}).then(function(d){ INDEX = d; });

  function escapeHtml(s){
    return s.replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  function highlight(text, terms){
    var out = escapeHtml(text);
    terms.forEach(function(t){
      if(!t) return;
      var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + ')', 'ig');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  function snippet(text, terms){
    var lower = text.toLowerCase();
    var pos = -1;
    for(var i=0;i<terms.length;i++){
      var p = lower.indexOf(terms[i]);
      if(p !== -1){ pos = p; break; }
    }
    if(pos === -1) return text.slice(0,140);
    var start = Math.max(0, pos - 50);
    var end = Math.min(text.length, pos + 110);
    return (start>0?'…':'') + text.slice(start,end) + (end<text.length?'…':'');
  }

  function score(item, terms){
    var t = item.title.toLowerCase();
    var body = item.text.toLowerCase();
    var s = 0;
    terms.forEach(function(term){
      if(!term) return;
      if(t.indexOf(term) !== -1) s += t === term ? 50 : 20;
      var count = body.split(term).length - 1;
      s += Math.min(count, 8) * 2;
    });
    return s;
  }

  function render(query){
    if(!query || !INDEX){ results.classList.remove('show'); results.innerHTML=''; return; }
    var terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    var scored = INDEX.map(function(item){ return {item:item, s:score(item, terms)}; })
      .filter(function(x){ return x.s > 0; })
      .sort(function(a,b){ return b.s - a.s; })
      .slice(0, 12);

    if(scored.length === 0){
      results.innerHTML = '<div class="sr-empty">No matches for "' + escapeHtml(query) + '". Try a shorter or different term.</div>';
      results.classList.add('show');
      return;
    }

    results.innerHTML = scored.map(function(x, i){
      var item = x.item;
      var snip = snippet(item.text, terms);
      return '<a class="sr-item' + (i===0?' sel':'') + '" href="' + base + item.url + '">' +
        '<div class="sr-cat">' + escapeHtml(item.cat_title) + '</div>' +
        '<div class="sr-title">' + highlight(item.title, terms) + '</div>' +
        '<div class="sr-snippet">' + highlight(snip, terms) + '</div>' +
        '</a>';
    }).join('');
    results.classList.add('show');
  }

  var debounceTimer;
  input.addEventListener('input', function(){
    clearTimeout(debounceTimer);
    var v = input.value;
    debounceTimer = setTimeout(function(){ render(v); }, 80);
  });
  input.addEventListener('focus', function(){ if(input.value) render(input.value); });
  document.addEventListener('click', function(e){
    if(!results.contains(e.target) && e.target !== input){
      results.classList.remove('show');
    }
  });
  input.addEventListener('keydown', function(e){
    var items = results.querySelectorAll('.sr-item');
    if(!items.length) return;
    var idx = -1;
    items.forEach(function(el, i){ if(el.classList.contains('sel')) idx = i; });
    if(e.key === 'ArrowDown'){
      e.preventDefault();
      if(idx >= 0) items[idx].classList.remove('sel');
      idx = (idx + 1) % items.length;
      items[idx].classList.add('sel');
      items[idx].scrollIntoView({block:'nearest'});
    } else if(e.key === 'ArrowUp'){
      e.preventDefault();
      if(idx >= 0) items[idx].classList.remove('sel');
      idx = (idx - 1 + items.length) % items.length;
      items[idx].classList.add('sel');
      items[idx].scrollIntoView({block:'nearest'});
    } else if(e.key === 'Enter'){
      var sel = results.querySelector('.sr-item.sel') || items[0];
      if(sel){ window.location = sel.getAttribute('href'); }
    } else if(e.key === 'Escape'){
      results.classList.remove('show'); input.blur();
    }
  });

  // mobile sidebar toggle
  var menuBtn = document.getElementById('menu-btn');
  var sidebar = document.getElementById('sidebar');
  var overlay = document.getElementById('overlay');
  if(menuBtn){
    menuBtn.addEventListener('click', function(){
      sidebar.classList.add('open'); overlay.classList.add('show');
    });
    overlay.addEventListener('click', function(){
      sidebar.classList.remove('open'); overlay.classList.remove('show');
    });
  }
})();
