// Reads a picked file's size and pixel dimensions in the browser and compares them with a rule.
// Nothing is uploaded; the file never leaves the device.
(function () {
  function kb(bytes) { return (bytes / 1024).toFixed(1); }
  function check(root) {
    var select = root.querySelector('select');
    var input = root.querySelector('input[type=file]');
    var out = root.querySelector('.result');
    function run() {
      var f = input.files && input.files[0];
      if (!f) return;
      var o = select.options[select.selectedIndex];
      var min = +o.dataset.min * 1024, max = +o.dataset.max * 1024;
      var minSafe = +o.dataset.min * 1024, maxSafe = +o.dataset.max * 1000;
      var w = +o.dataset.w || 0, h = +o.dataset.h || 0;
      var msgs = [];
      var sizeOk = f.size >= min && f.size <= max;
      var strict = f.size >= minSafe && f.size <= maxSafe;
      msgs.push('File size: <b>' + kb(f.size) + ' KB</b> (' + f.size.toLocaleString() + ' bytes). Allowed: ' + o.dataset.min + '–' + o.dataset.max + ' KB → ' +
        (strict ? '<span class="ok">OK</span>' : sizeOk ? '<span class="ok">OK</span>, but close to the limit. Some portals count 1 KB as 1000 bytes; aim a little lower to be safe.' : '<span class="bad">Not within the limit</span>'));
      if (!/jpe?g$/i.test(f.name) && !/jpeg/.test(f.type)) msgs.push('<span class="bad">Format:</span> the portal asks for JPG/JPEG.');
      var url = URL.createObjectURL(f), img = new Image();
      img.onload = function () {
        if (w && h) {
          var same = img.naturalWidth === w && img.naturalHeight === h;
          msgs.push('Pixels: <b>' + img.naturalWidth + ' × ' + img.naturalHeight + '</b>. Preferred: ' + w + ' × ' + h + ' → ' +
            (same ? '<span class="ok">matches</span>' : 'different (usually accepted if the size in KB is right, but resize if the portal rejects it)'));
        }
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
