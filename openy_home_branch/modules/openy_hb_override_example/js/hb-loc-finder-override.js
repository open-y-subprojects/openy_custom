/**
 * @file
 * Location finder home branch extension override example.
 */

(function (Drupal) {

  "use strict";

  /**
   * Override hb-location-finder.js plugin.
   *
   * @type {Drupal~behavior}
   */
  // First of all we need to find `hb-location-finder` in home branch
  // plugins list.
  Drupal.homeBranch.plugins
    .filter(function (plugin) {
      return plugin.name === 'hb-location-finder';
    })
    .forEach(function (plugin) {
      // We can override any settings property.
      // For example - change selectedText value:
      plugin.settings.selectedText = 'My Home Branch (NEW)';
      // Also, we can override component markup.
      // @see openy_home_branch/js/hb-plugins/hb-location-finder.js
      plugin.settings.addMarkup = function (context) {
        const id = context.dataset.hbId;
        const markup = Drupal.homeBranch.createElement(`
                  <div class="hb-location-checkbox-wrapper">
                    <input type="checkbox" value="` + id + `" id="hb-location-checkbox-` + id + `" class="hb-location-checkbox">
                    <label for="hb-location-checkbox-` + id + `">` + this.selectedText + `</label>
                    <span>TEST override</span>
                  </div>
                `);
        context.append(markup);
        this.element = markup.querySelector('input');
      };
    });
})(Drupal);
