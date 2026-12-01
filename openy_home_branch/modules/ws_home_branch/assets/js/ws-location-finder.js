/**
 * @file
 * Location finder home branch extension override.
 */

(function (Drupal) {

  "use strict";

  /**
   * Override hb-location-finder.js plugin.
   *
   * @type {Drupal~behavior}
   */
  Drupal.homeBranch.plugins
    .filter(function (plugin) {
      return plugin.name === 'hb-location-finder';
    })
    .forEach(function (plugin) {
      plugin.settings.addMarkup = function (context) {
        const id = context.dataset.hbId;
        const markup = Drupal.homeBranch.createElement('<div class="card-footer"><div class="hb-location-checkbox-wrapper hb-checkbox-wrapper">' +
          '<input type="checkbox" value="' + id + '" id="hb-location-checkbox-' + id + '" class="hb-location-checkbox">' +
          '<label for="hb-location-checkbox-' + id + '">' + this.selectedText + '</label>' +
          '</div></div>');
        context.append(markup);
        this.element = markup.querySelector('input');
      };
    });
})(Drupal);
