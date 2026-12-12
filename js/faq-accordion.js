/**
 * faq-accordion.js — FAQ 手風琴 + 分類篩選
 */

(function () {
  'use strict';

  // ===== Accordion Toggle =====
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.faq-question');
    if (!btn) return;

    var answer = btn.nextElementSibling;
    if (!answer || !answer.classList.contains('faq-answer')) return;

    var isOpen = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!isOpen));
    answer.classList.toggle('hidden');

    // 旋轉箭頭圖示
    var icon = btn.querySelector('.faq-icon');
    if (icon) {
      icon.classList.toggle('rotate-180');
    }
  });

  // ===== Category Tab Filtering =====
  var categoryBtns = document.querySelectorAll('.faq-cat-btn');
  var faqItems = document.querySelectorAll('.faq-item');

  if (categoryBtns.length > 0 && faqItems.length > 0) {
    categoryBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var category = btn.getAttribute('data-category');

        // 更新按鈕狀態
        categoryBtns.forEach(function (b) {
          b.classList.remove('bg-primary', 'text-white');
          b.classList.add('bg-gray-100', 'text-gray-700');
        });
        btn.classList.remove('bg-gray-100', 'text-gray-700');
        btn.classList.add('bg-primary', 'text-white');

        // 篩選 FAQ 項目
        faqItems.forEach(function (item) {
          if (category === 'all' || item.getAttribute('data-category') === category) {
            item.classList.remove('hidden');
          } else {
            item.classList.add('hidden');
          }
        });
      });
    });
  }
})();
