/*
 * KathaVansh favicon bridge.
 * Include this on any page that embeds KathaVansh in an <iframe>/<frame>:
 *   <script src="https://aps-kathavansh.netlify.app/favicon-bridge.js" defer></script>
 * The embedded site posts its favicon list; this script writes it into the outer page's <head>.
 */
(function () {
  var ALLOWED = /^https:\/\/((.+--)?aps-kathavansh\.netlify\.app|kathavansh\.adhirajpratapsingh\.in)$/;
  var ATTRS = ['rel', 'href', 'type', 'sizes'];

  function apply(icons, origin) {
    var head = document.head || document.getElementsByTagName('head')[0];
    if (!head) return;
    var old = head.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]');
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
    icons.forEach(function (icon) {
      if (!icon || typeof icon.href !== 'string') return;
      var url;
      try { url = new URL(icon.href); } catch (e) { return; }
      if (url.origin !== origin) return; // only icons hosted by the embedded site
      var link = document.createElement('link');
      ATTRS.forEach(function (a) { if (typeof icon[a] === 'string') link.setAttribute(a, icon[a]); });
      link.setAttribute('href', url.href);
      head.appendChild(link);
    });
  }

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!ALLOWED.test(e.origin) || !d || d.type !== 'kathavansh:favicon' || !Array.isArray(d.icons)) return;
    apply(d.icons, e.origin);
  });

  // Ask frames that already loaded before this script ran to resend.
  function ping() {
    var frames = document.querySelectorAll('iframe,frame');
    for (var i = 0; i < frames.length; i++) {
      try { frames[i].contentWindow.postMessage('kathavansh:favicon?', '*'); } catch (e) {}
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ping);
  else ping();
})();
