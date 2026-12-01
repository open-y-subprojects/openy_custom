/**
 * @file
 * Accessibility fixes for AddToCalendar JS.
 */

(function (Drupal, once) {
  "use strict";

  /**
   * Opens or closes the list of calendars of one AddToCalendar widget.
   *
   * @param {Element} widget
   *   The `.addtocalendar` element.
   */
  function toggleList(widget) {
    const activated = widget.classList.toggle('activated');
    widget.querySelectorAll('.atcb-list').forEach(function (list) {
      list.style.display = activated ? 'block' : 'none';
      list.style.visibility = activated ? 'visible' : 'hidden';
    });
  }

  Drupal.behaviors.atcFix = {
    attach: function (context) {
      once('addtocalendar', '.addtocalendar', context).forEach(function (widget) {
        widget.querySelectorAll('.atcb-link').forEach(function (link) {
          link.setAttribute('tabindex', '0');
        });
        widget.addEventListener('keydown', function (event) {
          // Trigger click behavior on the RETURN key, like regular links.
          if (event.key === 'Enter') {
            widget.click();
          }
        });
        widget.addEventListener('click', function () {
          toggleList(widget);
        });
      });
    }
  };

})(Drupal, once);
