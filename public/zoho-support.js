(function () {
  var pending = false;
  var ready = false;
  var timer;
  window.$zoho = window.$zoho || {};
  window.$zoho.salesiq = window.$zoho.salesiq || {};

  function notice(message, withEmail) {
    var box = document.getElementById('yeluoh-support-notice');
    if (!box) {
      box = document.createElement('div');
      box.id = 'yeluoh-support-notice';
      box.setAttribute('role', 'status');
      box.style.cssText = 'position:fixed;right:20px;bottom:90px;z-index:2147483647;background:#171717;color:white;padding:14px 18px;border:1px solid #555;border-radius:12px;font:14px sans-serif;max-width:300px';
      document.body.appendChild(box);
    }
    box.replaceChildren(document.createTextNode(message));
    if (withEmail) {
      var link = document.createElement('a');
      link.href = 'mailto:support@cyanovap.com';
      link.textContent = 'support@cyanovap.com';
      link.style.cssText = 'display:block;color:#8be26b;text-decoration:underline;margin-top:8px';
      box.appendChild(link);
      var close = document.createElement('button');
      close.textContent = '关闭';
      close.style.cssText = 'display:block;margin-top:8px;cursor:pointer';
      close.onclick = function () { box.remove(); };
      box.appendChild(close);
    }
  }

  function open() {
    var api = window.$zoho && window.$zoho.salesiq;
    if (!ready || !api) return false;
    try {
      if (api.chatwindow && typeof api.chatwindow.visible === 'function') {
        api.chatwindow.visible('show');
      } else if (api.floatwindow && typeof api.floatwindow.open === 'function') {
        api.floatwindow.open(function () {});
      } else return false;
      pending = false;
      clearTimeout(timer);
      var box = document.getElementById('yeluoh-support-notice');
      if (box) box.remove();
      return true;
    } catch (_) { return false; }
  }

  window.$zoho.salesiq.ready = function () {
    ready = true;
    if (pending) open();
  };

  document.addEventListener('click', function (event) {
    if (!event.target || !event.target.closest || !event.target.closest('[data-contact-chat]')) return;
    if (open()) return;
    pending = true;
    notice('正在加载在线客服…', false);
    clearTimeout(timer);
    timer = setTimeout(function () {
      pending = false;
      notice('在线客服暂时无法加载，请通过邮箱联系我们。', true);
    }, 8000);
  }, true);
})();
