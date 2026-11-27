// Keep the active plan visible in the scrolling nav on small screens.
(function () {
  var active = document.querySelector('.nav-trips a.active');
  if (active && active.scrollIntoView) {
    active.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
})();
