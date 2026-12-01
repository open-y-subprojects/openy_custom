/**
 * @file
 * Location finder extension with Home Branch logic.
 */

(function (Drupal) {

  "use strict";

  /**
   * Creates the first element of an HTML string.
   *
   * @param {string} html
   *   Markup with one root element.
   *
   * @return {Element}
   *   The created element, not yet in the document.
   */
  Drupal.homeBranch.createElement = function (html) {
    const template = document.createElement('template');
    template.innerHTML = html.trim();
    return template.content.firstElementChild;
  };

  /**
   * Runs onChange of the plugin when its event fires on an element of its selector.
   *
   * @param {object} settings
   *   Plugin settings with event, selector and onChange.
   */
  function listenForChanges(settings) {
    document.addEventListener(settings.event, function (event) {
      const el = event.target.closest ? event.target.closest(settings.selector) : null;
      if (!el) {
        return;
      }
      settings.onChange(event, el);
      event.preventDefault();
      event.stopPropagation();
    });
  }

  /**
   * Attaches a Home Branch plugin to an element.
   *
   * @param {Element|null} target
   *   The element the plugin works with (its addMarkup context), or null when
   *   the plugin creates its own markup.
   * @param {object} options
   *   Plugin settings; they override the defaults below.
   *
   * @return {object}
   *   The plugin instance with its own copy of the settings.
   */
  Drupal.homeBranch.hbPlugin = function (target, options) {
    const settings = Object.assign({

      // Selector that related to event (on-change, on-click).
      selector: null,

      // Event that trigger onChange function.
      event: null,

      // Storage for created element.
      element: null,

      // This function should contain base logic related to plugin instance.
      init: function (event, el) {},

      // This function should contain change logic related to plugin instance.
      onChange: function () {},

      // This function should provide markup related to plugin instance.
      addMarkup: function (context) {},

    }, options);
    const plugin = { target: target, settings: settings };

    // Re-init plugin instance on storage update.
    document.addEventListener('hb-after-storage-update', function () {
      settings.init(plugin);
    });

    // Run settings.onChange function when settings.event fires.
    if (settings.event && settings.selector) {
      listenForChanges(settings);
    }

    // Add Markup provided by plugin instance.
    settings.addMarkup(target);
    settings.init(plugin);

    return plugin;
  };

})(Drupal);
