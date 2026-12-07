/* Vacancy links: ?focus=ai|cad|texts opens the site with that project filter on and scrolls to Projects.
   Picking a filter chip writes it back to the URL, so the current view can be copied as a link. */
(function () {
  var TRACKS = ['ai', 'cad', 'texts'];
  var url = new URL(location.href);
  var focus = url.searchParams.get('focus');

  if (TRACKS.indexOf(focus) !== -1) {
    window.applyTrackFilter(focus);
    document.getElementById('projects').scrollIntoView();
  }

  document.getElementById('projects').addEventListener('click', function (e) {
    var chip = e.target.closest('[data-filter]');
    if (!chip) return;
    var track = chip.getAttribute('data-filter');
    var next = new URL(location.href);
    if (track === 'all') next.searchParams.delete('focus');
    else next.searchParams.set('focus', track);
    history.replaceState(null, '', next);
  });
})();
