/**
 * common.js — iGo寵物平台 共用腳本
 * Mobile menu toggle, scroll header shadow, GA4 custom events
 */

(function () {
  'use strict';

  // ===== Mobile Hamburger Menu =====
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileMenu.classList.toggle('hidden');
    });

    // 點選導航連結後自動關閉選單
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ===== Scroll Header Shadow =====
  var header = document.querySelector('header');
  if (header) {
    var lastScrollY = 0;
    window.addEventListener('scroll', function () {
      var scrollY = window.scrollY || window.pageYOffset;
      if (scrollY > 10) {
        header.classList.add('shadow-md');
      } else {
        header.classList.remove('shadow-md');
      }
      lastScrollY = scrollY;
    }, { passive: true });
  }

  // ===== GA4 Custom Events =====
  function trackEvent(action, category, label) {
    if (typeof gtag === 'function') {
      gtag('event', action, {
        event_category: category,
        event_label: label,
      });
    }
  }

  // 追蹤外部連結點擊
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (!link) return;
    var href = link.getAttribute('href');
    if (href && (href.startsWith('http') && !href.includes(window.location.hostname))) {
      trackEvent('click', 'outbound', href);
    }
    // 追蹤電話連結
    if (href && href.startsWith('tel:')) {
      trackEvent('click', 'phone', href.replace('tel:', ''));
    }
  });

  // 追蹤 CTA 按鈕
  document.querySelectorAll('[data-track]').forEach(function (el) {
    el.addEventListener('click', function () {
      trackEvent('click', 'cta', el.getAttribute('data-track'));
    });
  });
})();
