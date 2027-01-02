// 여행 페이지 공통 화면. 페이지마다 window.TRIP 에 일정과 좌표를 담아 두고 이 파일이 그린다.
(() => {
  const T = window.TRIP
  const $ = (s) => document.querySelector(s)
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {} } catch { return {} } }
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* 저장소가 막힌 브라우저 */ } }
  const KP = 'trip-' + T.id + '-pick', KD = 'trip-' + T.id + '-done'
  // 예전 주소에서 고른 안과 체크는 이어받는다(성남)
  const pick = { ...load(T.old + '-pick'), ...load(KP) }, done = { ...load(T.old + '-done'), ...load(KD) }
  const p2 = (x) => String(x).padStart(2, '0')
  const now = new Date()
  const today = [now.getFullYear(), p2(now.getMonth() + 1), p2(now.getDate())].join('-')
  const mapUrl = (q) => T.naver ? 'https://map.naver.com/p/search/' + encodeURIComponent(q) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q)
  const out = (q, cls = 'out') => `<a class="${cls}" href="${mapUrl(q)}" target="_blank" rel="noopener">${T.naver ? '네이버' : '구글'} 지도에서 보기</a>`
  const tel = (t) => t ? `<a href="tel:${t.replace(/-/g, '')}">${t}</a>` : ''
  const kid = (s, i, j) => s.k || i + '-' + j // 계획이 바뀐 줄은 k 를 따로 주어 예전 선택을 이어받지 않는다
  const cur = (k) => pick[k] === 1 || pick[k] === 2 ? pick[k] : 0
  const long = (d) => `${d.date} ${d.w}요일`
  let view = 'all', area = 0, pins = []

  // ---- 지도
  let map, layer
  const icon = (p, on) => {
    const s = p.alt ? 14 : 30
    const [x, y] = p.off || [0, 0]
    return L.divIcon({ className: '', iconSize: [s, s], iconAnchor: [s / 2 - x, s / 2 - y], popupAnchor: [x, y], html: `<div class="pin${on ? ' on' : ''}${p.alt ? ' alt' : ''}" style="width:${s}px;height:${s}px">${p.alt ? '' : p.label}</div>` })
  }
  // 가까운 장소끼리 핀이 겹치면 눌리지 않아서, 화면에서 서로 닿지 않을 만큼 벌린다(전체 보기는 같은 날짜끼리라 그대로 둔다)
  const spread = () => {
    if (view === 'all') return
    const ps = pins.filter((p) => p.m && !p.alt), from = ps.map((p) => map.latLngToLayerPoint(p.at)), to = from.map((a) => [a.x, a.y])
    // 지도 밖이나 확대 단추 밑으로 밀려나지 않게 안쪽에 붙잡는다. 처음부터 밖에 있던 핀은 그대로 둔다
    const size = map.getSize(), o = map.layerPointToContainerPoint([0, 0])
    const inside = from.map((a) => a.x + o.x > 0 && a.x + o.x < size.x && a.y + o.y > 0 && a.y + o.y < size.y)
    const keep = (i) => {
      if (!inside[i]) return
      const y = Math.min(Math.max(to[i][1] + o.y, 18), size.y - 18), right = size.x - (y < 96 ? 62 : 18)
      to[i] = [Math.min(Math.max(to[i][0] + o.x, 18), right) - o.x, y - o.y]
    }
    for (let t = 0, moved = true; moved && t < 80; t++) {
      moved = false
      for (let i = 0; i < to.length; i++) for (let j = i + 1; j < to.length; j++) {
        let dx = to[j][0] - to[i][0], dy = to[j][1] - to[i][1], d = Math.hypot(dx, dy)
        if (d >= 32) continue
        if (d < 1) { dx = Math.cos(j * 2.4); dy = Math.sin(j * 2.4); d = 1 }
        const k = (33 - d) / 2 / d
        to[i][0] -= dx * k; to[i][1] -= dy * k; to[j][0] += dx * k; to[j][1] += dy * k
        keep(i); keep(j)
        moved = true
      }
    }
    ps.forEach((p, i) => { p.off = [to[i][0] - from[i].x, to[i][1] - from[i].y]; p.m.setIcon(icon(p, p.on)) })
  }
  const draw = (line) => {
    if (!window.L) { $('#map').hidden = true; return }
    if (!map) {
      map = L.map('map', { scrollWheelZoom: false, zoomControl: false })
      map.attributionControl.setPrefix('')
      L.control.zoom({ position: 'topright' }).addTo(map)
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map)
      layer = L.layerGroup().addTo(map)
      map.on('zoomend', spread)
    }
    map.closePopup(); layer.clearLayers(); map.invalidateSize()
    $('#map').hidden = !pins.length
    if (!pins.length) return
    const near = pins.filter((p) => !p.far), fit = near.length ? near : pins
    if (line) L.polyline(near.filter((p) => !p.alt).map((p) => p.at), { className: 'line', weight: 3, opacity: .75, dashArray: '2 8' }).addTo(layer)
    for (const p of pins) {
      p.m = L.marker(p.at, { icon: icon(p), title: p.name, zIndexOffset: p.alt ? -500 : 0 }).addTo(layer)
      p.m.bindPopup(`<b>${p.name}</b>${p.sub ? p.sub + '<br>' : ''}<a href="${mapUrl(p.q)}" target="_blank" rel="noopener">${T.naver ? '네이버' : '구글'} 지도에서 보기</a>`, { autoPanPadding: [24, 24] })
      p.m.on('click', () => focus(p, true))
    }
    map.fitBounds(L.latLngBounds(fit.map((p) => p.at)), { padding: [34, 34], maxZoom: 15, animate: false })
    spread()
  }
  const focus = (p, fromMap) => {
    for (const x of pins) { x.on = x === p; x.m?.setIcon(icon(x, x.on)) }
    document.querySelectorAll('[data-n]').forEach((e) => e.classList.toggle('on', e.dataset.n === String(p.ref)))
    if (fromMap) document.querySelector(`[data-n="${p.ref}"]`)?.scrollIntoView({ block: 'end', behavior: 'smooth' })
    else if (map) { map.setView(p.at, Math.max(map.getZoom(), 15), { animate: false }); p.m.openPopup() }
  }
  const at = (key) => T.places[key]
  const pin = (key, o) => { const c = at(key); return { at: [c[0], c[1]], q: c[2], ...o } }

  // ---- 하루
  const dayView = (d, i) => {
    let n = 0
    pins = []
    let h = `<p class="date">${long(d)}</p><h2>${d.n}${d.k === today ? '<span class="now">오늘</span>' : ''}</h2>`
    if (d.slots) h += '<p class="tip">번호는 고른 안, 작은 점은 다른 안의 위치예요.</p>' + slots(d, i)
    else {
      const nt = d.items.every((x) => !x.t)
      h += (d.items.some((x) => x.p) ? '<p class="tip">일정을 누르면 지도에서 보여 줘요.</p>' : '') + `<ol class="its${nt ? ' nt' : ''}">` + d.items.map((x) => {
        if (x.h) return `<li class="team">${x.h}</li>`
        const c = x.p && at(x.p)
        const body = `<time>${x.t || ''}</time><span><b>${x.s}</b>${x.x ? `<small>${x.x}</small>` : ''}</span>`
        if (!c) return `<li class="${x.c}"><div class="row">${body}</div>${x.q ? out(x.q) : ''}</li>`
        n++
        pins.push(pin(x.p, { label: n, ref: n, name: x.s, sub: [x.t, x.x].filter(Boolean).join(' '), far: x.f }))
        return `<li class="${x.c}" data-n="${n}"><button type="button" class="row">${body}<span class="no">${n}</span></button></li>`
      }).join('') + '</ol>'
    }
    const nx = T.days[i + 1]
    if (nx) h += `<button type="button" class="next" data-v="${nx.k}"><span>다음, ${nx.date} ${nx.n}</span><span aria-hidden="true">›</span></button>`
    $('#list').innerHTML = h
    draw(!d.items?.some((x) => x.h))
  }
  // ---- 세 가지 안
  const opts = (s, k) => `<div class="opts" role="group" aria-label="${s.w}">${s.o.map((o, c) => `<button type="button" data-k="${k}" data-c="${c}" aria-pressed="${cur(k) === c}">${o.c ? `<small>${o.c}</small>` : ''}${o.s}</button>`).join('')}</div>`
  const slots = (d, i) => {
    let n = 0
    return d.slots.map((s, j) => {
      const k = kid(s, i, j), o = s.o[cur(k)], ps = (o.p || []).filter(at)
      let no = ''
      if (ps.length) {
        n++
        no = `<span class="no">${n}</span>`
        ps.forEach((p) => pins.push(pin(p, { label: n, ref: n, name: at(p)[3] || o.s, sub: s.w, far: o.f })))
      }
      s.o.forEach((x) => { if (x !== o) (x.p || []).filter((p) => at(p) && !ps.includes(p)).forEach((p) => pins.push(pin(p, { alt: true, ref: 0, name: at(p)[3] || x.s, sub: s.w + ' 다른 안', far: x.f }))) })
      return `<section class="slot"${no ? ` data-n="${n}"` : ''}><h3><time>${s.t}</time>${s.w}${no}</h3>${opts(s, k)}<div class="sel"><span>${o.x}</span>${tel(o.tel)}${o.q || ps.length ? out(o.q || at(ps[0])[2]) : ''}</div>${o.g ? `<details class="gd" open><summary>${o.g[0]}</summary>${o.m ? `<img src="/trip/assets/${o.m[0]}" width="328" height="644" alt="${o.m[1]}"><p>${o.m[2]}</p><a href="${o.m[3]}" target="_blank" rel="noopener">공식 배치도 보기</a>` : ''}${o.g[1].map(([t, l]) => `<h4>${t}</h4><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul>`).join('')}</details>` : ''}</section>`
    }).join('')
  }
  // ---- 전체
  const rows = (l) => `<ul class="t">${l.map(([a, b, c]) => `<li><div><b>${a}</b>${b ? `<small>${b}</small>` : ''}</div>${c ? `<span>${c}</span>` : ''}</li>`).join('')}</ul>`
  const checks = (l) => `<ul class="t">${l.map(([id, b, s, t]) => `<li><label><input type="checkbox" data-id="${id}"${done[id] ? ' checked' : ''}><span><b>${b}</b>${s ? `<small>${s}</small>` : ''}</span></label>${tel(t)}</li>`).join('')}</ul>`
  const allView = () => {
    pins = []
    let h = ''
    T.days.forEach((d, i) => {
      if (d.slots) {
        h += `<section class="brief"><button type="button" data-v="${d.k}">${d.date} ${d.w}${d.k === today ? '<span class="now">오늘</span>' : ''}<small>${d.n}</small></button><div class="g">${d.slots.map((s, j) => `<p><time>${s.t}</time>${s.w}</p>${opts(s, kid(s, i, j))}`).join('')}</div></section>`
        d.slots.forEach((s, j) => { const o = s.o[cur(kid(s, i, j))]; (o.p || []).filter(at).forEach((p) => pins.push(pin(p, { label: d.tab.split('~')[0], ref: d.k, name: at(p)[3] || o.s, sub: d.date + ' ' + s.w }))) })
        return
      }
      const main = d.items.filter((x) => x.c === 'm').map((x) => x.s)
      h += `<button type="button" class="card" data-v="${d.k}"><i>${d.tab}<small>${d.w}</small></i><span><b>${d.n}</b><span>${[...new Set(main.length ? main : d.items.filter((x) => x.s).map((x) => x.s))].join(', ')}</span></span></button>`
      d.items.forEach((x) => { if (x.p && at(x.p) && x.c !== 'v') pins.push(pin(x.p, { label: d.tab.split('~')[0], ref: d.k, name: x.s, sub: long(d) })) })
    })
    if (T.slots) {
      h = '<p class="tip">누르면 고른 안이 바뀌어요. 2일은 섞어 골라도 되고, 3일은 위아래로 같은 줄에서 골라야 길이 이어져요.</p>' + h
      const book = T.days.flatMap((d, i) => d.slots.map((s, j) => s.o[cur(kid(s, i, j))])).filter((o) => o.b)
      h += `<section class="more"><h2>고른 곳 중 예약할 곳</h2>${checks(book.map((o) => [o.id, o.s, o.b, o.tel]))}</section><section class="more"><h2>미리 챙길 것</h2>${checks(T.prep)}</section>`
    }
    h += T.more.map(([t, l]) => `<section class="more"><h2>${t}</h2>${rows(l)}</section>`).join('') + `<p class="note">${T.note}</p>`
    $('#list').innerHTML = h
    draw(false)
  }
  // ---- 음식점
  const foodView = () => {
    pins = []
    const [, when, l] = T.food[area]
    $('#list').innerHTML = `<h2>동네별 음식점</h2><div class="chips">${T.food.map((f, i) => `<button type="button" data-a="${i}" aria-pressed="${i === area}">${f[0]}</button>`).join('')}</div><p class="tip">${when}. 번호가 있는 곳은 누르면 지도에서 보여 줘요.</p><ul class="fd">${l.map((f) => {
      const c = f.p && at(f.p)
      if (c) pins.push(pin(f.p, { label: pins.length + 1, ref: pins.length + 1, name: f.s, sub: '', q: f.q }))
      const body = `<span><b>${f.s}${f.e ? `<em>${f.e}</em>` : ''}</b><small>${f.x}</small></span>`
      return `<li${c ? ` data-n="${pins.length}"` : ''}>${c ? `<button type="button" class="row">${body}<span class="no">${pins.length}</span></button>` : `<div class="row">${body}</div>`}<p>${tel(f.tel)}${out(f.q)}</p></li>`
    }).join('')}</ul>`
    draw(false)
  }

  // ---- 탭
  const tabs = [['all', '전체', ''], ...T.days.map((d) => [d.k, d.tab, d.w]), ...(T.food ? [['food', '음식점', '']] : [])]
  $('.tabs').innerHTML = tabs.map(([v, a, b]) => `<button type="button" role="tab" data-v="${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join('')
  const go = (v, first) => {
    view = tabs.some((t) => t[0] === v) ? v : 'all'
    document.body.className = view === 'all' ? '' : 'day'
    document.querySelectorAll('.tabs button').forEach((b) => {
      const on = b.dataset.v === view
      b.setAttribute('aria-selected', on)
      if (on) b.parentNode.scrollLeft = b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2
    })
    const i = T.days.findIndex((d) => d.k === view)
    if (view === 'all') allView(); else if (view === 'food') foodView(); else dayView(T.days[i], i)
    if (!first) {
      history.replaceState(null, '', '#' + view)
      const top = $('.tabs').offsetTop, y = $('header').offsetHeight
      if (scrollY > y) scrollTo(0, Math.min(top, y))
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.v) return go(b.dataset.v)
    if (b.dataset.a) { area = +b.dataset.a; return foodView() }
    if (b.dataset.k) {
      pick[b.dataset.k] = +b.dataset.c; save(KP, pick)
      const { k, c } = b.dataset
      const i = T.days.findIndex((d) => d.k === view)
      i < 0 ? allView() : dayView(T.days[i], i)
      document.querySelector(`[data-k="${k}"][data-c="${c}"]`)?.focus({ preventScroll: true })
      return
    }
    const n = b.closest('[data-n]')?.dataset.n
    const p = n && pins.find((x) => String(x.ref) === n)
    if (p) focus(p)
  })
  document.addEventListener('change', (e) => { if (e.target.dataset.id) { done[e.target.dataset.id] = e.target.checked; save(KD, done) } })
  addEventListener('hashchange', () => go(location.hash.slice(1), true))
  go(location.hash.slice(1) || (T.days.some((d) => d.k === today) ? today : 'all'), true)
})()
