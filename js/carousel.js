/**
 * carousel.js — 首頁輪播（自動播放 + 手動切換 + 觸控滑動）
 */

(function () {
  'use strict';

  var carousel = document.getElementById('carousel');
  if (!carousel) return;

  var track = carousel.querySelector('.carousel-track');
  var slides = carousel.querySelectorAll('.carousel-slide');
  var prevBtn = carousel.querySelector('.carousel-prev');
  var nextBtn = carousel.querySelector('.carousel-next');
  var dots = carousel.querySelectorAll('.carousel-dot');

  if (!track || slides.length === 0) return;

  var currentIndex = 0;
  var slideCount = slides.length;
  var autoPlayInterval = null;
  var autoPlayDelay = 5000;

  function goTo(index) {
    if (index < 0) index = slideCount - 1;
    if (index >= slideCount) index = 0;
    currentIndex = index;
    track.style.transform = 'translateX(-' + (currentIndex * 100) + '%)';

    // 更新 dots
    if (dots.length > 0) {
      dots.forEach(function (dot, i) {
        dot.classList.toggle('bg-primary', i === currentIndex);
        dot.classList.toggle('bg-gray-300', i !== currentIndex);
      });
    }
  }

  function next() {
    goTo(currentIndex + 1);
  }

  function prev() {
    goTo(currentIndex - 1);
  }

  // 按鈕
  if (prevBtn) prevBtn.addEventListener('click', function () { prev(); resetAutoPlay(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { next(); resetAutoPlay(); });

  // Dots
  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () { goTo(i); resetAutoPlay(); });
  });

  // 自動播放
  function startAutoPlay() {
    autoPlayInterval = setInterval(next, autoPlayDelay);
  }

  function stopAutoPlay() {
    if (autoPlayInterval) {
      clearInterval(autoPlayInterval);
      autoPlayInterval = null;
    }
  }

  function resetAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
  }

  // 滑鼠 hover 暫停
  carousel.addEventListener('mouseenter', stopAutoPlay);
  carousel.addEventListener('mouseleave', startAutoPlay);

  // 觸控滑動
  var touchStartX = 0;
  var touchEndX = 0;

  carousel.addEventListener('touchstart', function (e) {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  carousel.addEventListener('touchend', function (e) {
    touchEndX = e.changedTouches[0].screenX;
    var diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        next();
      } else {
        prev();
      }
      resetAutoPlay();
    }
  }, { passive: true });

  // 鍵盤
  carousel.setAttribute('tabindex', '0');
  carousel.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { prev(); resetAutoPlay(); }
    if (e.key === 'ArrowRight') { next(); resetAutoPlay(); }
  });

  // 初始化
  goTo(0);
  startAutoPlay();
})();
