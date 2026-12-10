/* ==========================================================
   Rave-Kalender Rhein-Main – App
   Loads data/events.json, shows the events as flyers and
   handles filters, language and the detail view.
   You normally never need to change this file: new events
   go into data/events.json.
   ========================================================== */
(function () {
  'use strict';

  // ---------- Settings ----------

  // Known genres: name and flyer colour. A genre that is not in this list
  // still works: it gets a filter chip as soon as one event uses it, a name
  // made from its id ("dubstep" -> "Dubstep") and a colour from SPARE_COLOURS.
  // Names and colours can also be set in data/events.json under "genres".
  var GENRE_INFO = {
    techno:     { de: 'Techno',      en: 'Techno',      color: '#e4ff1a' }, // acid yellow
    house:      { de: 'House',       en: 'House',       color: '#ff4fa8' }, // hot pink
    dnb:        { de: 'Drum & Bass', en: 'Drum & Bass', color: '#3dff6e' }, // toxic green
    hardtechno: { de: 'Hardtechno',  en: 'Hardtechno',  color: '#ff6a3d' }, // warning orange
    trance:     { de: 'Trance',      en: 'Trance',      color: '#b98cff' }, // UV purple
    bass:       { de: 'Bass',        en: 'Bass',        color: '#29e6ff' }, // cyan
    other:      { de: 'Sonstiges',   en: 'Other',       color: '#ece6d6' }  // photocopy paper
  };
  // bright colours that keep black text readable, used for new genres
  var SPARE_COLOURS = ['#ffd23f', '#7cffcb', '#ff9de2', '#a0ff3d', '#ffb347', '#8fd3ff', '#ff7e7e', '#d4ff8a', '#f5a3ff', '#5ef2d6'];
  var CITIES = ['Frankfurt', 'Mainz', 'Wiesbaden', 'Darmstadt', 'Offenbach', 'Hanau'];
  var DEFAULT_LENGTH_HOURS = 8; // used when an event has no end time
  var DATA_URL = 'data/events.json';
  var LINEUP_MAX_CHARS = 64;  // flyer line-up: roughly three lines on a phone
  var LINEUP_MAX_ARTISTS = 6;

  // ---------- Texts in German and English ----------

  var TEXT = {
    de: {
      skip: 'Zu den Events springen',
      tagline: 'Raves & Clubnächte in Frankfurt, Mainz, Wiesbaden, Darmstadt, Offenbach & Hanau',
      tape: 'RAVE-KALENDER RHEIN-MAIN ✶ FRANKFURT ✶ MAINZ ✶ WIESBADEN ✶ DARMSTADT ✶ OFFENBACH ✶ HANAU ✶ ',
      weekcount: function (n) { return '<strong>' + n + '</strong> ' + (n === 1 ? 'Event' : 'Events') + ' in den nächsten 7 Tagen'; },
      langButton: 'EN',
      langLabel: 'Switch to English',
      filterTitle: 'Filter',
      filterButton: 'Filter',
      showResults: function (n) { return n === 1 ? '1 Event zeigen' : n + ' Events zeigen'; },
      searchLabel: 'Suche',
      searchPlaceholder: 'Artist, Club, Event …',
      genre: 'Genre',
      city: 'Stadt',
      when: 'Wann',
      venue: 'Club',
      allVenues: 'Alle Clubs & Locations',
      from: 'Von',
      to: 'Bis',
      datePlaceholder: 'TT.MM.',
      whenAll: 'Alle',
      whenToday: 'Heute',
      whenWeekend: 'Wochenende',
      whenWeek: '7 Tage',
      whenRange: 'Zeitraum',
      reset: 'Filter zurücksetzen',
      results: function (n) { return n === 1 ? '1 Event' : n + ' Events'; },
      none: 'Nix gefunden. Probier weniger Filter.',
      loading: 'Lade Events …',
      loadError: 'Die Events konnten nicht geladen werden. Bitte lade die Seite neu.',
      groupToday: 'Heute',
      groupTomorrow: 'Morgen',
      groupWeekend: 'Dieses Wochenende',
      groupThisWeek: 'Diese Woche',
      groupNextWeek: 'Nächste Woche',
      free: 'Frei',
      freeLong: 'Eintritt frei',
      priceUnknown: 'Preis offen',
      lineup: 'Line-up',
      more: function (n) { return '+' + n + ' mehr'; },
      venueLabel: 'Ort',
      priceLabel: 'Eintritt',
      genreLabel: 'Genre',
      secret: 'Location wird noch bekanntgegeben',
      addCal: 'In den Kalender',
      map: 'Karte',
      tickets: 'Tickets',
      sourceLink: 'Zur Quelle',
      close: 'Schließen',
      foundAt: function (name, date) { return 'Gefunden bei ' + name + (date ? ', zuletzt geprüft am ' + date : '') + '.'; },
      footer1: 'Alle Angaben ohne Gewähr. Jedes Event verlinkt auf die Quelle, wo wir es gefunden haben. Bitte checkt vor dem Losgehen die Infos beim Veranstalter.',
      updated: function (d) { return 'Daten zuletzt aktualisiert: ' + d; },
      openEnd: 'open end',
      timeTBA: 'Uhrzeit folgt',
      locale: 'de-DE',
      days: ['SO', 'MO', 'DI', 'MI', 'DO', 'FR', 'SA'],
      daysLong: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
    },
    en: {
      skip: 'Skip to events',
      tagline: 'Raves & club nights in Frankfurt, Mainz, Wiesbaden, Darmstadt, Offenbach & Hanau',
      tape: 'RAVE-KALENDER RHEIN-MAIN ✶ FRANKFURT ✶ MAINZ ✶ WIESBADEN ✶ DARMSTADT ✶ OFFENBACH ✶ HANAU ✶ ',
      weekcount: function (n) { return '<strong>' + n + '</strong> ' + (n === 1 ? 'event' : 'events') + ' in the next 7 days'; },
      langButton: 'DE',
      langLabel: 'Auf Deutsch umschalten',
      filterTitle: 'Filters',
      filterButton: 'Filter',
      showResults: function (n) { return n === 1 ? 'Show 1 event' : 'Show ' + n + ' events'; },
      searchLabel: 'Search',
      searchPlaceholder: 'Artist, club, event …',
      genre: 'Genre',
      city: 'City',
      when: 'When',
      venue: 'Club',
      allVenues: 'All clubs & locations',
      from: 'From',
      to: 'To',
      datePlaceholder: 'DD.MM.',
      whenAll: 'All',
      whenToday: 'Today',
      whenWeekend: 'Weekend',
      whenWeek: '7 days',
      whenRange: 'Dates',
      reset: 'Reset filters',
      results: function (n) { return n === 1 ? '1 event' : n + ' events'; },
      none: 'Nothing found. Try fewer filters.',
      loading: 'Loading events …',
      loadError: 'The events could not be loaded. Please reload the page.',
      groupToday: 'Today',
      groupTomorrow: 'Tomorrow',
      groupWeekend: 'This weekend',
      groupThisWeek: 'This week',
      groupNextWeek: 'Next week',
      free: 'Free',
      freeLong: 'Free entry',
      priceUnknown: 'Price tba',
      lineup: 'Line-up',
      more: function (n) { return '+' + n + ' more'; },
      venueLabel: 'Venue',
      priceLabel: 'Entry',
      genreLabel: 'Genre',
      secret: 'Location to be announced',
      addCal: 'Add to calendar',
      map: 'Map',
      tickets: 'Tickets',
      sourceLink: 'Original source',
      close: 'Close',
      foundAt: function (name, date) { return 'Found at ' + name + (date ? ', last checked on ' + date : '') + '.'; },
      footer1: 'All information without guarantee. Every event links to the source where we found it. Please check the details with the organiser before you go.',
      updated: function (d) { return 'Data last updated: ' + d; },
      openEnd: 'open end',
      timeTBA: 'Time TBA',
      locale: 'en-GB',
      days: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
      daysLong: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    }
  };

  // ---------- State ----------

  var events = [];      // all upcoming events (past ones removed)
  var genreList = [];   // genres that upcoming events use, in filter order
  var meta = {};        // "updated" date etc. from events.json
  var state = defaultState();
  var detailOpenedByUs = false;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function defaultState() {
    return {
      lang: 'de',
      genres: [],
      cities: [],
      venue: '',
      when: 'all',
      from: '',
      to: '',
      q: '',
      event: ''
    };
  }

  function t(key) {
    var v = TEXT[state.lang][key];
    return v === undefined ? TEXT.de[key] : v;
  }

  // ---------- Small helpers ----------

  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function slug(s) {
    return String(s).toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  // "2026-12-12T23:00" -> local Date (times in the data file are German local time)
  function parseLocal(s) {
    if (!s) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(s);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  }

  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes()); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dm(d) { return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.'; }
  function hm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function dowMon0(d) { return (d.getDay() + 6) % 7; } // Monday = 0 … Sunday = 6

  function hash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  function genreInfo(g) {
    var extra = (meta.genres && meta.genres[g]) || {};
    var base = GENRE_INFO[g] || {};
    return {
      de: extra.de || base.de,
      en: extra.en || base.en,
      color: extra.color || base.color
    };
  }

  function genreName(g) {
    var info = genreInfo(g);
    var name = info[state.lang] || info.de || info.en;
    if (name) return name;
    // "deep-house" -> "Deep House"
    return g.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  }

  function genreColor(g) {
    var info = genreInfo(g);
    if (info.color) return info.color;
    var spare = genreList.filter(function (x) { return !genreInfo(x).color; }).indexOf(g);
    if (spare === -1) spare = hash(g);
    return SPARE_COLOURS[spare % SPARE_COLOURS.length];
  }

  function cssColor(g) { return '--c:' + genreColor(g); }

  function priceText(e, long) {
    if (e.priceNote) return e.priceNote;
    if (e.price === 0) return long ? t('freeLong') : t('free');
    if (typeof e.price === 'number') return e.price + ' €';
    return t('priceUnknown');
  }

  // "Robert Johnson, Nordring 131, Offenbach"
  function address(e) {
    return [e.venue, e.address, e.city].filter(Boolean).join(', ');
  }

  function timeText(e) {
    if (e._noTime) return t('timeTBA');
    if (!e._end || !e.end) return hm(e._start) + ' – ' + t('openEnd');
    return hm(e._start) + ' – ' + hm(e._end);
  }

  // ---------- Loading ----------

  function loadData() {
    return fetch(DATA_URL, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function prepare(data) {
    meta = data || {};
    var now = new Date();
    var list = (meta.events || []).map(function (e) {
      var ev = Object.assign({}, e);
      ev._start = parseLocal(e.start);
      // "start" without a time (only "2027-01-22"): the club has not said when it starts.
      // Sort it into the evening and keep it visible until the next morning.
      ev._noTime = /^\d{4}-\d{2}-\d{2}$/.test(e.start || '');
      if (ev._noTime && ev._start) ev._start = new Date(ev._start.getTime() + 22 * 3600e3);
      ev._end = parseLocal(e.end) || (ev._start && new Date(ev._start.getTime() + DEFAULT_LENGTH_HOURS * 3600e3));
      ev.genres = (e.genres || []).map(function (g) { return slug(g); }).filter(Boolean)
        .filter(function (g, i, all) { return all.indexOf(g) === i; });
      if (!ev.genres.length) ev.genres = ['other'];
      ev.lineup = e.lineup || [];
      ev._venueId = slug(e.city + '-' + e.venue);
      ev._search = [e.name, e.venue, e.city, ev.lineup.join(' '), e.promoter || ''].join(' ').toLowerCase();
      return ev;
    }).filter(function (e) {
      return e._start && e._end > now; // past events disappear automatically
    });
    list.sort(function (a, b) { return a._start - b._start || a.name.localeCompare(b.name); });
    events = list;

    // filter chips: known genres in their usual order, then new ones A–Z, "other" last
    var known = Object.keys(GENRE_INFO);
    var used = [];
    events.forEach(function (e) { e.genres.forEach(function (g) { if (used.indexOf(g) === -1) used.push(g); }); });
    genreList = used.sort(function (a, b) {
      if (a === 'other') return 1;
      if (b === 'other') return -1;
      var ia = known.indexOf(a), ib = known.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return genreName(a).localeCompare(genreName(b));
    });
  }

  // ---------- URL <-> state ----------

  function readURL() {
    var p = new URLSearchParams(location.search);
    var s = defaultState();
    var stored = null;
    try { stored = localStorage.getItem('lang'); } catch (err) { /* private mode */ }
    s.lang = p.get('lang') === 'en' || (!p.get('lang') && stored === 'en') ? 'en' : 'de';
    s.genres = (p.get('genre') || '').split(',').filter(function (g) { return genreList.indexOf(g) !== -1; });
    s.cities = (p.get('city') || '').split(',').filter(Boolean).map(function (c) {
      return allCities().filter(function (x) { return slug(x) === c; })[0];
    }).filter(Boolean);
    s.venue = p.get('club') || '';
    s.when = ['all', 'today', 'weekend', 'week', 'range'].indexOf(p.get('when')) !== -1 ? p.get('when') : 'all';
    s.from = /^\d{4}-\d{2}-\d{2}$/.test(p.get('from') || '') ? p.get('from') : '';
    s.to = /^\d{4}-\d{2}-\d{2}$/.test(p.get('to') || '') ? p.get('to') : '';
    s.q = p.get('q') || '';
    s.event = p.get('event') || '';
    state = s;
  }

  function buildURL(withEvent) {
    var p = new URLSearchParams();
    if (state.lang === 'en') p.set('lang', 'en');
    if (state.genres.length) p.set('genre', state.genres.join(','));
    if (state.cities.length) p.set('city', state.cities.map(slug).join(','));
    if (state.venue) p.set('club', state.venue);
    if (state.when !== 'all') p.set('when', state.when);
    if (state.when === 'range' && state.from) p.set('from', state.from);
    if (state.when === 'range' && state.to) p.set('to', state.to);
    if (state.q) p.set('q', state.q);
    if (withEvent) p.set('event', withEvent);
    var qs = p.toString();
    return location.pathname + (qs ? '?' + qs : '');
  }

  function writeURL() {
    try { history.replaceState(null, '', buildURL(state.event)); } catch (err) { /* e.g. sandboxed preview */ }
  }

  // ---------- Filtering ----------

  function allCities() {
    var extra = [];
    events.forEach(function (e) {
      if (CITIES.indexOf(e.city) === -1 && extra.indexOf(e.city) === -1) extra.push(e.city);
    });
    return CITIES.concat(extra.sort());
  }

  function whenRange() {
    var now = new Date();
    var today = startOfDay(now);
    switch (state.when) {
      case 'today':
        return [today, addDays(today, 1)];
      case 'weekend': {
        var dow = dowMon0(today);           // Mon 0 … Sun 6
        var fri = addDays(today, 4 - dow);  // Friday of this week
        return [fri, addDays(fri, 3)];      // Fri 00:00 until Mon 00:00
      }
      case 'week':
        return [today, addDays(today, 7)];
      case 'range': {
        var a = state.from ? parseLocal(state.from) : today;
        var b = state.to ? addDays(parseLocal(state.to), 1) : null;
        return [a, b];
      }
      default:
        return null;
    }
  }

  function matches(e, ignore) {
    ignore = ignore || {};
    if (!ignore.genre && state.genres.length &&
        !e.genres.some(function (g) { return state.genres.indexOf(g) !== -1; })) return false;
    if (!ignore.city && state.cities.length && state.cities.indexOf(e.city) === -1) return false;
    if (!ignore.venue && state.venue && e._venueId !== state.venue) return false;
    if (!ignore.when) {
      var r = whenRange();
      if (r) {
        var a = r[0], b = r[1];
        var startsInside = e._start >= a && (!b || e._start < b);
        // an event that started earlier only counts if it is running right now
        var now = new Date();
        var runningAtStart = e._start < a && a <= now && e._end > now;
        if (!startsInside && !runningAtStart) return false;
      }
    }
    if (!ignore.q && state.q) {
      var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      for (var i = 0; i < words.length; i++) {
        if (e._search.indexOf(words[i]) === -1) return false;
      }
    }
    return true;
  }

  // ---------- Grouping ("Heute", "Dieses Wochenende", …) ----------

  function groupOf(e) {
    var today = startOfDay(new Date());
    var day = startOfDay(e._start);
    if (day <= today) return { key: 'today', title: t('groupToday'), sub: dayLabel(today) };
    var nextMonday = addDays(today, 7 - dowMon0(today));
    var diff = Math.round((day - today) / 864e5);
    if (day < nextMonday) {
      if (dowMon0(day) >= 4) return { key: 'weekend', title: t('groupWeekend') };
      if (diff === 1) return { key: 'tomorrow', title: t('groupTomorrow'), sub: dayLabel(day) };
      return { key: 'thisweek', title: t('groupThisWeek') };
    }
    if (day < addDays(nextMonday, 7)) return { key: 'nextweek', title: t('groupNextWeek') };
    var month = new Intl.DateTimeFormat(t('locale'), { month: 'long', year: 'numeric' }).format(day);
    return { key: 'm' + day.getFullYear() + '-' + day.getMonth(), title: month };
  }

  function dayLabel(d) { return t('daysLong')[d.getDay()] + ', ' + dm(d); }

  // ---------- Rendering ----------

  function render() {
    document.documentElement.lang = state.lang;
    applyStaticTexts();
    renderChips();
    renderVenues();
    renderList();
    writeURL();
  }

  function applyStaticTexts() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (typeof v === 'string') el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
    });
    var tape = document.querySelector('[data-tape]');
    if (tape) tape.textContent = new Array(9).join(t('tape'));
    var lt = $('lang-toggle');
    lt.textContent = t('langButton');
    lt.setAttribute('aria-label', t('langLabel'));

    var today = startOfDay(new Date());
    var weekEnd = addDays(today, 7);
    var n = events.filter(function (e) { return e._start < weekEnd; }).length;
    $('weekcount').innerHTML = t('weekcount')(n);

    $('updated').textContent = meta.updated ? t('updated')(formatDate(parseLocal(meta.updated))) : '';
    $('search').value = state.q;
  }

  function formatDate(d) {
    return new Intl.DateTimeFormat(t('locale'), { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }

  function chip(label, pressed, attrs, cls, count) {
    return '<button type="button" class="chip ' + (cls || '') + '" aria-pressed="' + pressed + '" ' + attrs + '>' +
      esc(label) + (count !== undefined ? '<span class="count">' + count + '</span>' : '') + '</button>';
  }

  function renderChips() {
    // counts show how many events each option would give with the other filters kept
    var genreHtml = genreList.map(function (g) {
      var n = events.filter(function (e) { return matches(e, { genre: true }) && e.genres.indexOf(g) !== -1; }).length;
      return chip(genreName(g), state.genres.indexOf(g) !== -1, 'data-genre="' + esc(g) + '" style="' + cssColor(g) + '"', 'genre', n);
    }).join('');
    $('genre-chips').innerHTML = genreHtml;

    $('city-chips').innerHTML = allCities().map(function (c) {
      var n = events.filter(function (e) { return matches(e, { city: true, venue: true }) && e.city === c; }).length;
      return chip(c, state.cities.indexOf(c) !== -1, 'data-city="' + esc(c) + '"', '', n);
    }).join('');

    var whens = [['all', 'whenAll'], ['today', 'whenToday'], ['weekend', 'whenWeekend'], ['week', 'whenWeek'], ['range', 'whenRange']];
    $('when-chips').innerHTML = whens.map(function (w) {
      return chip(t(w[1]), state.when === w[0], 'data-when="' + w[0] + '"');
    }).join('');

    $('range-row').hidden = state.when !== 'range';
    $('date-from').value = state.from;
    $('date-to').value = state.to;
    showDate('date-from', state.from);
    showDate('date-to', state.to);
    $('date-from').min = isoDate(new Date());
    $('date-to').min = state.from || isoDate(new Date());
  }

  // shows a picked date as DD.MM. (like everywhere else on the page)
  function showDate(id, value) {
    var box = $(id + '-shown');
    var d = parseLocal(value);
    box.textContent = d ? dm(d) + (d.getFullYear() !== new Date().getFullYear() ? d.getFullYear() : '') : t('datePlaceholder');
    box.classList.toggle('is-empty', !d);
    $(id).setAttribute('aria-label', t(id === 'date-from' ? 'from' : 'to') + (d ? ': ' + dm(d) + d.getFullYear() : ''));
  }

  function openPicker(input) {
    try { if (input.showPicker) input.showPicker(); } catch (err) { /* the browser opens its own picker */ }
  }

  function renderVenues() {
    var sel = $('venue-select');
    var byCity = {};
    events.forEach(function (e) {
      if (state.cities.length && state.cities.indexOf(e.city) === -1) return;
      byCity[e.city] = byCity[e.city] || {};
      byCity[e.city][e._venueId] = e.venue;
    });
    // forget a selected club that is no longer in the chosen cities
    var known = Object.keys(byCity).some(function (c) { return byCity[c][state.venue]; });
    if (state.venue && !known) state.venue = '';

    var html = '<option value="">' + esc(t('allVenues')) + '</option>';
    allCities().forEach(function (c) {
      if (!byCity[c]) return;
      var ids = Object.keys(byCity[c]).sort(function (a, b) { return byCity[c][a].localeCompare(byCity[c][b]); });
      html += '<optgroup label="' + esc(c) + '">' + ids.map(function (id) {
        return '<option value="' + esc(id) + '"' + (id === state.venue ? ' selected' : '') + '>' + esc(byCity[c][id]) + '</option>';
      }).join('') + '</optgroup>';
    });
    sel.innerHTML = html;
    sel.value = state.venue;
  }

  function renderList() {
    var box = $('events');
    box.setAttribute('aria-busy', 'false');
    var list = events.filter(function (e) { return matches(e); });

    $('result-count').textContent = t('results')(list.length);
    $('show-results').textContent = t('showResults')(list.length);
    var active = state.genres.length + state.cities.length + (state.venue ? 1 : 0) + (state.when !== 'all' ? 1 : 0);
    $('filter-badge').textContent = active;
    $('filter-badge').hidden = !active;
    $('reset').hidden = !active && !state.q;

    if (!list.length) {
      box.innerHTML = '<div class="empty"><p>' + esc(t('none')) + '</p></div>';
      return;
    }

    var html = '';
    var current = null;
    list.forEach(function (e) {
      var g = groupOf(e);
      if (!current || current.key !== g.key) {
        if (current) html += '</div></section>';
        current = g;
        html += '<section class="group"><h2 class="group-title">' + esc(g.title) +
          (g.sub ? '<small>' + esc(g.sub) + '</small>' : '') + '</h2><div class="grid">';
      }
      html += card(e);
    });
    html += '</div></section>';
    box.innerHTML = html;
  }

  // Short line-up for the flyer: as many artists as fit in about three lines,
  // the rest becomes "+8 mehr". The detail view shows the full list.
  function lineupHtml(artists) {
    var shown = [];
    var chars = 0;
    for (var i = 0; i < artists.length && shown.length < LINEUP_MAX_ARTISTS; i++) {
      chars += artists[i].length + 3;
      if (shown.length && chars > LINEUP_MAX_CHARS) break;
      shown.push(artists[i]);
    }
    if (artists.length - shown.length === 1) shown.push(artists[artists.length - 1]); // "+1 mehr" would hide a name for nothing
    var html = shown.map(function (a) {
      return '<span class="artist' + (a.length > 22 ? ' long' : '') + '">' + esc(a) + '</span>';
    }).join('&nbsp;<span aria-hidden="true">✶</span> ');
    var rest = artists.length - shown.length;
    if (rest) html += '<span class="more">' + esc(t('more')(rest)) + '</span>';
    return html;
  }

  function card(e) {
    var tilt = ((hash(e.id) % 50) - 25) / 10; // between -2.5 and 2.5 degrees
    var main = e.genres[0];
    var lineup = lineupHtml(e.lineup);

    return '<article class="flyer" style="--tilt:' + tilt + 'deg;' + cssColor(main) + '">' +
      '<div class="flyer-top">' +
        '<p class="flyer-date"><span class="dow">' + t('days')[e._start.getDay()] + '</span>' + dm(e._start) + '</p>' +
        '<p class="flyer-time">' + timeText(e) + '</p>' +
      '</div>' +
      '<h3 class="flyer-name"><a href="' + esc(buildURL(e.id)) + '" data-event="' + esc(e.id) + '">' + esc(e.name) + '</a></h3>' +
      (lineup ? '<p class="flyer-lineup">' + lineup + '</p>' : '') +
      '<div class="flyer-foot">' +
        '<p class="flyer-venue">' + esc(e.venue) + '<span>' + esc(e.city) + '</span></p>' +
        '<p class="flyer-price">' + esc(priceText(e)) + '</p>' +
      '</div>' +
      '<ul class="genres" aria-label="' + esc(t('genreLabel')) + '">' + e.genres.map(function (g) {
        return '<li class="sticker" style="' + cssColor(g) + '">' + esc(genreName(g)) + '</li>';
      }).join('') + '</ul>' +
    '</article>';
  }

  // ---------- Detail view ----------

  function findEvent(id) {
    return events.filter(function (e) { return e.id === id; })[0];
  }

  function renderDetail(e) {
    var dlg = $('detail');
    dlg.style.setProperty('--c', genreColor(e.genres[0]));
    var mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address(e));
    var where = e.secretLocation ? t('secret') + (e.locationNote ? ' (' + e.locationNote + ')' : '') : address(e);
    var source = esc(t('foundAt')(e.sourceName || '?', e.lastChecked ? formatDate(parseLocal(e.lastChecked)) : '')) +
      (e.sourceUrl ? ' <a href="' + esc(e.sourceUrl) + '" target="_blank" rel="noopener">' + esc(t('sourceLink')) + ' ↗</a>' : '');

    $('detail-inner').innerHTML =
      '<button type="button" class="detail-close" id="detail-close" aria-label="' + esc(t('close')) + '">✕</button>' +
      '<p class="detail-date"><span class="dow">' + t('days')[e._start.getDay()] + '</span>' + dm(e._start) + e._start.getFullYear() + '</p>' +
      '<p class="detail-time">' + timeText(e) + '</p>' +
      '<h2 id="detail-title">' + esc(e.name) + '</h2>' +
      (e.lineup.length ? '<ul class="detail-lineup" aria-label="' + esc(t('lineup')) + '">' + e.lineup.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' : '') +
      (e.description ? '<p class="detail-desc">' + esc(e.description) + '</p>' : '') +
      '<dl class="detail-facts">' +
        '<dt>' + esc(t('venueLabel')) + '</dt><dd>' + esc(where) + '</dd>' +
        '<dt>' + esc(t('priceLabel')) + '</dt><dd>' + esc(priceText(e, true)) + '</dd>' +
        '<dt>' + esc(t('genreLabel')) + '</dt><dd>' + e.genres.map(genreName).map(esc).join(', ') + '</dd>' +
      '</dl>' +
      '<div class="detail-actions">' +
        '<button type="button" class="btn" id="ics-btn">' + esc(t('addCal')) + '</button>' +
        (e.ticketUrl ? '<a class="btn" href="' + esc(e.ticketUrl) + '" target="_blank" rel="noopener">' + esc(t('tickets')) + ' ↗</a>' : '') +
        (!e.secretLocation ? '<a class="btn ghost" href="' + esc(mapUrl) + '" target="_blank" rel="noopener">' + esc(t('map')) + ' ↗</a>' : '') +
      '</div>' +
      '<p class="detail-source">' + source + '</p>';

    $('detail-close').addEventListener('click', closeDetail);
    $('ics-btn').addEventListener('click', function () { downloadIcs(e); });
  }

  function openDetail(id, push) {
    var e = findEvent(id);
    if (!e) { state.event = ''; return; }
    state.event = id;
    renderDetail(e);
    var dlg = $('detail');
    dlg.classList.remove('closing');
    if (push) {
      try { history.pushState(null, '', buildURL(id)); detailOpenedByUs = true; } catch (err) { /* ignore */ }
    }
    if (!dlg.open) {
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    }
    $('detail-close').focus();
  }

  // closes with a short "peel off" animation, or at once for people who asked for less motion
  function closeDetail() {
    var dlg = $('detail');
    if (!dlg.open || dlg.classList.contains('closing')) return;
    if (reducedMotion.matches) { dlg.close(); return; }
    dlg.classList.add('closing');
    var finish = function () {
      if (!dlg.classList.contains('closing')) return; // opened again in the meantime
      dlg.classList.remove('closing');
      dlg.close();
    };
    dlg.addEventListener('animationend', finish, { once: true });
    setTimeout(finish, 300); // in case the animation does not run
  }

  function onDetailClosed() {
    if (!state.event) return;
    var id = state.event;
    state.event = '';
    if (detailOpenedByUs) {
      detailOpenedByUs = false;
      history.back();
    } else {
      writeURL();
    }
    var link = document.querySelector('[data-event="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
    if (link) link.focus({ preventScroll: true });
  }

  // ---------- Calendar file (.ics) ----------

  function icsEscape(s) {
    return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }

  function icsFold(line) {
    var out = [];
    while (line.length > 74) { out.push(line.slice(0, 74)); line = ' ' + line.slice(74); }
    out.push(line);
    return out.join('\r\n');
  }

  function icsDate(d) {
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
  }

  function downloadIcs(e) {
    var now = new Date();
    var stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var desc = [];
    if (e.lineup.length) desc.push(t('lineup') + ': ' + e.lineup.join(', '));
    if (e.description) desc.push(e.description);
    if (e.ticketUrl || e.sourceUrl) desc.push(e.ticketUrl || e.sourceUrl);
    var location = e.secretLocation ? t('secret') + ', ' + e.city : address(e);
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Rave-Kalender Rhein-Main//DE',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VTIMEZONE',
      'TZID:Europe/Berlin',
      'BEGIN:DAYLIGHT',
      'TZOFFSETFROM:+0100',
      'TZOFFSETTO:+0200',
      'TZNAME:CEST',
      'DTSTART:19700329T020000',
      'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
      'END:DAYLIGHT',
      'BEGIN:STANDARD',
      'TZOFFSETFROM:+0200',
      'TZOFFSETTO:+0100',
      'TZNAME:CET',
      'DTSTART:19701025T030000',
      'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
      'END:STANDARD',
      'END:VTIMEZONE',
      'BEGIN:VEVENT',
      'UID:' + e.id + '@rave-kalender-rhein-main',
      'DTSTAMP:' + stamp,
      e._noTime ? 'DTSTART;VALUE=DATE:' + icsDate(e._start).slice(0, 8) : 'DTSTART;TZID=Europe/Berlin:' + icsDate(e._start),
      e._noTime ? 'DTEND;VALUE=DATE:' + icsDate(new Date(e._start.getTime() + 24 * 3600e3)).slice(0, 8) : 'DTEND;TZID=Europe/Berlin:' + icsDate(e._end),
      'SUMMARY:' + icsEscape(e.name),
      'LOCATION:' + icsEscape(location),
      'DESCRIPTION:' + icsEscape(desc.join('\n\n'))
    ];
    if (e.ticketUrl || e.sourceUrl) lines.push('URL:' + (e.ticketUrl || e.sourceUrl));
    lines.push('END:VEVENT', 'END:VCALENDAR');
    var text = lines.map(icsFold).join('\r\n') + '\r\n';

    var blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = slug(e.name || 'event') + '.ics';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // ---------- Filter panel on phones ----------

  function setFiltersOpen(open) {
    document.querySelector('.controls').classList.toggle('is-open', open);
    $('filter-toggle').setAttribute('aria-expanded', String(open));
  }

  // ---------- Events (clicks, typing, back button) ----------

  function toggle(list, value) {
    var i = list.indexOf(value);
    if (i === -1) list.push(value); else list.splice(i, 1);
  }

  function bind() {
    $('genre-chips').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-genre]');
      if (!b) return;
      toggle(state.genres, b.getAttribute('data-genre'));
      render();
    });

    $('city-chips').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-city]');
      if (!b) return;
      toggle(state.cities, b.getAttribute('data-city'));
      render();
    });

    $('when-chips').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-when]');
      if (!b) return;
      state.when = b.getAttribute('data-when');
      render();
      if (state.when === 'range') $('date-from').focus({ preventScroll: true });
    });

    $('date-from').addEventListener('change', function () {
      state.from = this.value;
      if (state.to && state.from && state.to < state.from) state.to = state.from;
      render();
    });
    $('date-to').addEventListener('change', function () { state.to = this.value; render(); });
    ['date-from', 'date-to'].forEach(function (id) {
      var input = $(id);
      input.addEventListener('click', function () { openPicker(input); });
      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openPicker(input); }
      });
    });

    $('venue-select').addEventListener('change', function () { state.venue = this.value; render(); });

    var typing;
    $('search').addEventListener('input', function () {
      var v = this.value;
      clearTimeout(typing);
      typing = setTimeout(function () {
        state.q = v.trim();
        renderChips();
        renderList();
        writeURL();
      }, 150);
    });

    $('reset').addEventListener('click', function () {
      var lang = state.lang;
      state = defaultState();
      state.lang = lang;
      render();
    });

    $('lang-toggle').addEventListener('click', function () {
      state.lang = state.lang === 'de' ? 'en' : 'de';
      try { localStorage.setItem('lang', state.lang); } catch (err) { /* ignore */ }
      render();
      if (state.event && findEvent(state.event)) renderDetail(findEvent(state.event));
    });

    $('events').addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-event]');
      if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      ev.preventDefault();
      openDetail(a.getAttribute('data-event'), true);
    });

    $('filter-toggle').addEventListener('click', function () {
      setFiltersOpen(this.getAttribute('aria-expanded') !== 'true');
    });
    $('show-results').addEventListener('click', function () {
      setFiltersOpen(false);
      $('events').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    });

    var dlg = $('detail');
    dlg.addEventListener('close', onDetailClosed);
    dlg.addEventListener('cancel', function (ev) { // Escape key
      ev.preventDefault();
      closeDetail();
    });
    dlg.addEventListener('click', function (ev) {
      if (ev.target === dlg) closeDetail(); // click on the dark backdrop
    });

    window.addEventListener('popstate', function () {
      detailOpenedByUs = false;
      var before = buildURL('');
      readURL();
      if (buildURL('') !== before) render(); // only redraw when the filters changed
      if (state.event) openDetail(state.event, false);
      else closeDetail();
    });
  }

  // ---------- Start ----------

  function start() {
    readURL();
    applyStaticTexts();
    bind();
    loadData().then(function (data) {
      prepare(data);
      readURL(); // again, now that cities from the data are known
      render();
      if (state.event) openDetail(state.event, false);
    }).catch(function (err) {
      console.error(err);
      $('events').setAttribute('aria-busy', 'false');
      $('events').innerHTML = '<p class="status">' + esc(t('loadError')) + '</p>';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
