/**
 * home-location.js — 首頁定位排序與地區切換
 */

(function () {
  'use strict';

  var nearbySection = document.getElementById('nearby-stores');
  var container = document.getElementById('featured-stores');
  if (!container) return;

  var cards = Array.prototype.slice.call(container.querySelectorAll('.store-card'));
  if (cards.length === 0) return;

  var locationStatus = document.getElementById('location-status');
  var viewSummary = document.getElementById('store-view-summary');
  var noResults = document.getElementById('home-no-results');
  var useLocationBtn = document.getElementById('use-location-btn');
  var showAllBtn = document.getElementById('show-all-btn');
  var districtBtns = Array.prototype.slice.call(document.querySelectorAll('.district-tab'));

  var activeDistrict = 'all';
  var activeMode = 'all';
  var currentPosition = null;

  function readSectionValue(name, fallback) {
    if (!nearbySection) return fallback;
    var value = nearbySection.getAttribute('data-' + name);
    return value === null || value === '' ? fallback : value;
  }

  function formatTemplate(template, values) {
    return String(template || '').replace(/__([a-zA-Z0-9_]+)__/g, function (_, key) {
      return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : '';
    });
  }

  function getAllDistrictLabel() {
    var labels = districtBtns
      .map(function (button) {
        return button.getAttribute('data-district');
      })
      .filter(function (district) {
        return district && district !== 'all';
      });

    return labels.join('、');
  }

  var nearbyLimit = parseInt(readSectionValue('nearby-limit', String(cards.length)), 10);
  if (!Number.isFinite(nearbyLimit) || nearbyLimit < 1) {
    nearbyLimit = cards.length;
  }

  var messages = {
    statusLoading: readSectionValue('status-loading', ''),
    statusSuccess: readSectionValue('status-success', ''),
    statusUnsupported: readSectionValue('status-unsupported', ''),
    statusDenied: readSectionValue('status-denied', ''),
    statusUnavailable: readSectionValue('status-unavailable', ''),
    statusTimeout: readSectionValue('status-timeout', ''),
    statusError: readSectionValue('status-error', ''),
    statusAll: readSectionValue('status-all', ''),
    summaryAll: readSectionValue('summary-all', ''),
    summaryNearby: readSectionValue('summary-nearby', ''),
    summaryEmpty: readSectionValue('summary-empty', ''),
    distancePrefix: readSectionValue('distance-prefix', ''),
  };

  function setStatus(message, tone) {
    if (!locationStatus) return;

    locationStatus.textContent = message;
    locationStatus.className = 'rounded-lg px-4 py-3 text-sm';

    if (tone === 'success') {
      locationStatus.classList.add('bg-green-50', 'text-green-700');
      return;
    }

    if (tone === 'warn') {
      locationStatus.classList.add('bg-amber-50', 'text-amber-700');
      return;
    }

    locationStatus.classList.add('bg-primary/5', 'text-primary-dark');
  }

  function setActionButtonState(button, active) {
    if (!button) return;

    button.classList.remove(
      'bg-primary', 'text-white', 'hover:bg-primary-dark',
      'bg-gray-100', 'text-gray-700', 'hover:bg-gray-200',
      'bg-white/80', 'text-slate-700', 'hover:border-primary', 'hover:text-primary'
    );

    if (active) {
      button.classList.add('bg-primary', 'text-white', 'hover:bg-primary-dark');
      return;
    }

    button.classList.add('bg-gray-100', 'text-gray-700', 'hover:bg-gray-200');
  }

  function setDistrictButtonState() {
    districtBtns.forEach(function (button) {
      var isActive = button.getAttribute('data-district') === activeDistrict;
      button.classList.remove('bg-primary', 'text-white', 'bg-gray-100', 'text-gray-700', 'hover:bg-gray-200');

      if (isActive) {
        button.classList.add('bg-primary', 'text-white');
        return;
      }

      button.classList.add('bg-gray-100', 'text-gray-700', 'hover:bg-gray-200');
    });
  }

  function parseCoordinate(value) {
    var number = parseFloat(value);
    return Number.isFinite(number) ? number : null;
  }

  function toRadians(value) {
    return value * Math.PI / 180;
  }

  function calculateDistanceKm(fromLat, fromLng, toLat, toLng) {
    var earthRadiusKm = 6371;
    var deltaLat = toRadians(toLat - fromLat);
    var deltaLng = toRadians(toLng - fromLng);
    var a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
      Math.cos(toRadians(fromLat)) * Math.cos(toRadians(toLat)) *
      Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return earthRadiusKm * c;
  }

  function formatDistance(distanceKm) {
    if (distanceKm < 1) {
      return Math.round(distanceKm * 1000) + ' 公尺';
    }

    if (distanceKm < 10) {
      return distanceKm.toFixed(1) + ' 公里';
    }

    return Math.round(distanceKm) + ' 公里';
  }

  function updateDistanceInfo(card) {
    var distanceEl = card.querySelector('.store-distance');
    if (!distanceEl) return Number.POSITIVE_INFINITY;

    if (!currentPosition) {
      distanceEl.textContent = '';
      distanceEl.classList.add('hidden');
      return Number.POSITIVE_INFINITY;
    }

    var latitude = parseCoordinate(card.getAttribute('data-latitude'));
    var longitude = parseCoordinate(card.getAttribute('data-longitude'));
    if (latitude === null || longitude === null) {
      distanceEl.textContent = '';
      distanceEl.classList.add('hidden');
      return Number.POSITIVE_INFINITY;
    }

    var distanceKm = calculateDistanceKm(currentPosition.latitude, currentPosition.longitude, latitude, longitude);
    distanceEl.textContent = messages.distancePrefix + formatDistance(distanceKm);
    distanceEl.classList.remove('hidden');

    return distanceKm;
  }

  function renderStores() {
    var orderedCards = cards.slice();
    var visibleCount = 0;

    if (activeMode === 'nearby' && currentPosition) {
      orderedCards.sort(function (left, right) {
        var leftDistance = updateDistanceInfo(left);
        var rightDistance = updateDistanceInfo(right);

        if (leftDistance !== rightDistance) {
          return leftDistance - rightDistance;
        }

        return Number(left.getAttribute('data-default-order')) - Number(right.getAttribute('data-default-order'));
      });
    } else {
      orderedCards.sort(function (left, right) {
        updateDistanceInfo(left);
        updateDistanceInfo(right);
        return Number(left.getAttribute('data-default-order')) - Number(right.getAttribute('data-default-order'));
      });
    }

    orderedCards.forEach(function (card) {
      container.appendChild(card);

      var matchesDistrict = activeDistrict === 'all' || card.getAttribute('data-district') === activeDistrict;
      var withinNearbyLimit = activeMode !== 'nearby' || !currentPosition || visibleCount < nearbyLimit;
      var shouldShow = matchesDistrict && withinNearbyLimit;

      if (shouldShow) {
        card.classList.remove('hidden');
        visibleCount += 1;
      } else {
        card.classList.add('hidden');
      }
    });

    if (noResults) {
      noResults.classList.toggle('hidden', visibleCount !== 0);
    }

    if (viewSummary) {
      var districtLabel = activeDistrict === 'all' ? getAllDistrictLabel() : activeDistrict;

      if (visibleCount === 0) {
        viewSummary.textContent = formatTemplate(messages.summaryEmpty, {
          district: districtLabel,
          count: visibleCount,
        });
      } else if (activeMode === 'nearby' && currentPosition) {
        viewSummary.textContent = formatTemplate(messages.summaryNearby, {
          district: districtLabel,
          count: visibleCount,
        });
      } else {
        viewSummary.textContent = formatTemplate(messages.summaryAll, {
          district: districtLabel,
          count: visibleCount,
        });
      }
    }

    setActionButtonState(useLocationBtn, activeMode === 'nearby' && !!currentPosition);
    setActionButtonState(showAllBtn, activeMode === 'all' || !currentPosition);
    setDistrictButtonState();
  }

  function requestLocation() {
    if (!navigator.geolocation) {
      currentPosition = null;
      activeMode = 'all';
      setStatus(messages.statusUnsupported, 'warn');
      renderStores();
      return;
    }

    setStatus(messages.statusLoading, 'info');

    navigator.geolocation.getCurrentPosition(function (position) {
      currentPosition = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      activeMode = 'nearby';
      setStatus(messages.statusSuccess, 'success');
      renderStores();
    }, function (error) {
      currentPosition = null;
      activeMode = 'all';

      if (error && error.code === 1) {
        setStatus(messages.statusDenied, 'warn');
      } else if (error && error.code === 2) {
        setStatus(messages.statusUnavailable, 'warn');
      } else if (error && error.code === 3) {
        setStatus(messages.statusTimeout, 'warn');
      } else {
        setStatus(messages.statusError, 'warn');
      }

      renderStores();
    }, {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 300000,
    });
  }

  if (useLocationBtn) {
    useLocationBtn.addEventListener('click', requestLocation);
  }

  if (showAllBtn) {
    showAllBtn.addEventListener('click', function () {
      activeMode = 'all';
      setStatus(messages.statusAll, 'info');
      renderStores();
    });
  }

  districtBtns.forEach(function (button) {
    button.addEventListener('click', function () {
      activeDistrict = button.getAttribute('data-district') || 'all';
      renderStores();
    });
  });

  renderStores();
  requestLocation();
})();
