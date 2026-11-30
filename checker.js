// Reads a picked file's size (and, for images with a preferred size, its pixel dimensions)
// in the browser and compares them with the selected rule. Nothing is uploaded.
// Option attributes: data-min / data-max (KB), data-w / data-h (px, optional),
// data-ext (comma list, default "jpg,jpeg"), data-label (text shown for the limit, optional).
(function () {
  function size(bytes) {
    return bytes >= 1000000 ? (bytes / 1000000).toFixed(2) + ' MB' : (bytes / 1024).toFixed(1) + ' KB';
  }
  function check(root) {
    var select = root.querySelector('select');
    var input = root.querySelector('input[type=file]');
    var out = root.querySelector('.result');
    function run() {
      var f = input.files && input.files[0];
      if (!f) return;
      var o = select.options[select.selectedIndex];
      var minKb = +o.dataset.min || 0, maxKb = +o.dataset.max;
      var min = minKb * 1024, max = maxKb * 1024, maxSafe = maxKb * 1000;
      var w = +o.dataset.w || 0, h = +o.dataset.h || 0;
      var exts = (o.dataset.ext || 'jpg,jpeg').split(',');
      var allowed = o.dataset.label || (minKb ? minKb + '–' : 'up to ') + maxKb + ' KB';
      var msgs = [];
      var sizeOk = f.size >= min && f.size <= max;
      var strict = f.size >= min && f.size <= maxSafe;
      msgs.push('File size: <b>' + size(f.size) + '</b> (' + f.size.toLocaleString() + ' bytes). Allowed: ' + allowed + ' → ' +
        (strict ? '<span class="ok">OK</span>' : sizeOk ? '<span class="ok">OK</span>, but close to the limit. Some portals count 1 KB as 1000 bytes; aim a little lower to be safe.' : '<span class="bad">Not within the limit</span>'));
      var ext = (f.name.split('.').pop() || '').toLowerCase();
      if (exts.indexOf(ext) < 0) msgs.push('<span class="bad">Format:</span> .' + ext + ' is not on the list for this rule (' + exts.map(function (e) { return '.' + e; }).join(', ') + ').');
      if (!(w && h) || !/^image\//.test(f.type)) { out.innerHTML = msgs.join('<br>'); return; }
      var url = URL.createObjectURL(f), img = new Image();
      img.onload = function () {
        var same = img.naturalWidth === w && img.naturalHeight === h;
        msgs.push('Pixels: <b>' + img.naturalWidth + ' × ' + img.naturalHeight + '</b>. Preferred: ' + w + ' × ' + h + ' → ' +
          (same ? '<span class="ok">matches</span>' : 'different (usually accepted if the size in KB is right, but resize if the portal rejects it)'));
        out.innerHTML = msgs.join('<br>');
        URL.revokeObjectURL(url);
      };
      img.onerror = function () { out.innerHTML = msgs.join('<br>') + '<br><span class="bad">This file could not be read as an image.</span>'; };
      img.src = url;
    }
    input.addEventListener('change', run);
    select.addEventListener('change', run);
  }
  document.querySelectorAll('.tool[data-checker]').forEach(check);
})();
