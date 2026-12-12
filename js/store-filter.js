/**
 * store-filter.js — 推薦店家篩選功能
 * 依照 district 和 service 進行 data-attribute 篩選
 */

(function () {
  'use strict';

  var filterBtns = document.querySelectorAll('.filter-btn');
  var storeCards = document.querySelectorAll('.store-card');
  var noResults = document.getElementById('no-results');

  if (filterBtns.length === 0 || storeCards.length === 0) return;

  var activeFilters = {
    district: 'all',
    service: 'all',
  };

  function applyFilters() {
    var visibleCount = 0;

    storeCards.forEach(function (card) {
      var matchDistrict =
        activeFilters.district === 'all' ||
        card.getAttribute('data-district') === activeFilters.district;

      var matchService =
        activeFilters.service === 'all' ||
        (card.getAttribute('data-services') || '').includes(activeFilters.service);

      if (matchDistrict && matchService) {
        card.classList.remove('hidden');
        visibleCount++;
      } else {
        card.classList.add('hidden');
      }
    });

    // 顯示/隱藏無結果訊息
    if (noResults) {
      if (visibleCount === 0) {
        noResults.classList.remove('hidden');
      } else {
        noResults.classList.add('hidden');
      }
    }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filterType = btn.getAttribute('data-filter');
      var filterValue = btn.getAttribute('data-value');

      if (!filterType) return;

      activeFilters[filterType] = filterValue;

      // 更新同類型按鈕的 active 狀態
      filterBtns.forEach(function (b) {
        if (b.getAttribute('data-filter') === filterType) {
          b.classList.remove('bg-primary', 'text-white');
          b.classList.add('bg-gray-100', 'text-gray-700');
        }
      });
      btn.classList.remove('bg-gray-100', 'text-gray-700');
      btn.classList.add('bg-primary', 'text-white');

      applyFilters();
    });
  });
})();
