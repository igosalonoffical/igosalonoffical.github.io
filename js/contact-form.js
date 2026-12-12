/**
 * contact-form.js — 聯絡表單驗證 + Google Apps Script 送出
 */

(function () {
  'use strict';

  var form = document.getElementById('contact-form');
  if (!form) return;

  var submitBtn = form.querySelector('button[type="submit"]');
  var submitBtnText = submitBtn ? submitBtn.textContent.trim() : '送出';
  var formStatus = document.getElementById('form-status');
  var successEl = document.getElementById('form-success');
  var errorEl = document.getElementById('form-error');
  var submitTimeout = null;

  // 驗證規則
  function validateField(field) {
    var value = field.value.trim();
    var errorDiv = document.getElementById(field.id + '-error') ||
      document.getElementById(field.name + '-error');

    // Required check
    if (field.hasAttribute('required') && !value) {
      showFieldError(field, errorDiv, '此欄位為必填');
      return false;
    }

    // Email format check
    if (field.type === 'email' && value) {
      var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(value)) {
        showFieldError(field, errorDiv, '請輸入有效的 Email 地址');
        return false;
      }
    }

    // Min length check
    if (field.tagName === 'TEXTAREA' && value && value.length < 10) {
      showFieldError(field, errorDiv, '訊息內容至少需要 10 個字');
      return false;
    }

    clearFieldError(field, errorDiv);
    return true;
  }

  function showFieldError(field, errorDiv, message) {
    field.classList.add('border-red-500');
    field.classList.remove('border-gray-300');
    if (errorDiv) {
      errorDiv.textContent = message;
      errorDiv.classList.remove('hidden');
    }
  }

  function clearFieldError(field, errorDiv) {
    field.classList.remove('border-red-500');
    field.classList.add('border-gray-300');
    if (errorDiv) {
      errorDiv.classList.add('hidden');
    }
  }

  // 即時驗證
  var fields = form.querySelectorAll('input, select, textarea');
  fields.forEach(function (field) {
    field.addEventListener('blur', function () {
      validateField(field);
    });
  });

  // 送出
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // 驗證所有欄位
    var allValid = true;
    fields.forEach(function (field) {
      if (!validateField(field)) {
        allValid = false;
      }
    });

    if (!allValid) return;

    // 防重複送出
    if (submitBtn.disabled) return;
    submitBtn.disabled = true;
    submitBtn.textContent = '送出中...';

    // 隱藏先前的狀態訊息
    if (formStatus) formStatus.classList.add('hidden');
    if (successEl) successEl.classList.add('hidden');
    if (errorEl) errorEl.classList.add('hidden');

    // 取得 Apps Script URL（從 data attribute）
    var appsScriptUrl = (form.getAttribute('data-action') || '').trim();
    if (!appsScriptUrl) {
      showFormError('表單設定錯誤，請直接來信 igopethub@gmail.com');
      resetButton();
      return;
    }

    submitViaGoogleAppsScript(appsScriptUrl);
  });

  function submitViaGoogleAppsScript(appsScriptUrl) {
    var iframeName = 'gas-submit-frame-' + Date.now();
    var iframe = document.createElement('iframe');
    iframe.name = iframeName;
    iframe.title = 'hidden-form-target';
    iframe.style.display = 'none';

    var originalAction = form.getAttribute('action') || '';
    var originalMethod = form.getAttribute('method') || '';
    var originalTarget = form.getAttribute('target') || '';

    ensureHiddenField('source', window.location.href);
    ensureHiddenField('submittedAt', new Date().toISOString());

    document.body.appendChild(iframe);

    var completed = false;
    iframe.addEventListener('load', function () {
      if (completed) return;
      completed = true;
      if (submitTimeout) {
        window.clearTimeout(submitTimeout);
        submitTimeout = null;
      }
      cleanupSubmit(iframe, originalAction, originalMethod, originalTarget);
      showFormSuccess();
      form.reset();
      resetButton();
    }, { once: true });

    submitTimeout = window.setTimeout(function () {
      if (completed) return;
      completed = true;
      cleanupSubmit(iframe, originalAction, originalMethod, originalTarget);
      showFormError('送出逾時，請稍後再試或直接來信 igopethub@gmail.com');
      resetButton();
    }, 15000);

    form.setAttribute('action', appsScriptUrl);
    form.setAttribute('method', 'POST');
    form.setAttribute('target', iframeName);
    form.submit();
  }

  function ensureHiddenField(name, value) {
    var field = form.querySelector('input[name="' + name + '"]');
    if (!field) {
      field = document.createElement('input');
      field.type = 'hidden';
      field.name = name;
      form.appendChild(field);
    }
    field.value = value;
  }

  function cleanupSubmit(iframe, action, method, target) {
    if (action) form.setAttribute('action', action); else form.removeAttribute('action');
    if (method) form.setAttribute('method', method); else form.removeAttribute('method');
    if (target) form.setAttribute('target', target); else form.removeAttribute('target');
    window.setTimeout(function () {
      if (iframe && iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 100);
  }

  function showFormSuccess() {
    if (formStatus) formStatus.classList.remove('hidden');
    if (successEl) {
      successEl.classList.remove('hidden');
      if (errorEl) errorEl.classList.add('hidden');
      successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function showFormError(msg) {
    if (formStatus) formStatus.classList.remove('hidden');
    if (errorEl) {
      errorEl.textContent = msg;
      errorEl.classList.remove('hidden');
      if (successEl) successEl.classList.add('hidden');
      errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function resetButton() {
    submitBtn.disabled = false;
    submitBtn.textContent = submitBtnText;
  }
})();
