(function () {
  'use strict';
  // Every project and profile link is built from these two values.
  var GITHUB_USERNAME = 'TahaAlTawil03';
  var PROJECTS_REPO = 'portfolio-projects';

  document.querySelectorAll('[data-repo]').forEach(function (a) {
    a.href = 'https://github.com/' + GITHUB_USERNAME + '/' + PROJECTS_REPO + '/tree/main/' + a.getAttribute('data-repo');
  });
  document.querySelectorAll('[data-github-profile]').forEach(function (a) {
    a.href = 'https://github.com/' + GITHUB_USERNAME;
  });
  document.querySelectorAll('[data-github-handle]').forEach(function (el) {
    el.textContent = GITHUB_USERNAME;
  });

  var root = document.documentElement;
  root.classList.add('js');

  // Theme toggle
  var toggle = document.getElementById('theme-toggle');
  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b1117' : '#fbf8f2');
  }
  setTheme(root.getAttribute('data-theme') || 'dark');
  toggle.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  // Nav: scrolled state, mobile menu, active section
  var nav = document.getElementById('nav');
  var burger = document.getElementById('nav-burger');
  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
  }
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  document.querySelectorAll('.nav__links a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));
  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { sectionObserver.observe(s); });

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Project filters
  var cards = Array.prototype.slice.call(document.querySelectorAll('.project'));
  var filters = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var empty = document.getElementById('projects-empty');

  function fieldsOf(card) { return (card.getAttribute('data-fields') || '').split(/\s+/); }

  filters.forEach(function (btn) {
    var f = btn.getAttribute('data-filter');
    var n = f === 'all' ? cards.length : cards.filter(function (c) { return fieldsOf(c).indexOf(f) !== -1; }).length;
    btn.querySelector('.count').textContent = n;
    if (n === 0) btn.hidden = true;
  });

  function applyFilter(f) {
    var shown = 0;
    cards.forEach(function (card) {
      var match = f === 'all' || fieldsOf(card).indexOf(f) !== -1;
      card.classList.toggle('is-hidden', !match);
      card.classList.remove('is-entering');
      if (match) {
        void card.offsetWidth;
        card.classList.add('is-entering');
        card.style.animationDelay = (shown * 40) + 'ms';
        shown++;
      }
    });
    empty.hidden = shown !== 0;
    filters.forEach(function (b) {
      var active = b.getAttribute('data-filter') === f;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  }

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      applyFilter(f);
      history.replaceState(null, '', f === 'all' ? '#projects' : '#projects/' + f);
    });
  });

  var m = location.hash.match(/^#projects\/(\w+)/);
  if (m && filters.some(function (b) { return b.getAttribute('data-filter') === m[1]; })) {
    applyFilter(m[1]);
    document.getElementById('projects').scrollIntoView();
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
