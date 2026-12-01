/**
 * @file
 * Cookies storage JavaScript for the Open Y Home Branch module.
 */

(function(Drupal, drupalSettings, once) {

  "use strict";

  // Replaces core/js-cookie (removed in Drupal 12). Same cookie name, value and
  // lifetime as before, so existing visitors keep their home branch.
  const cookies = {
    get: function (name) {
      const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
      return match ? decodeURIComponent(match[1]) : undefined;
    },
    set: function (name, value, days, path) {
      const expires = new Date(Date.now() + days * 864e5).toUTCString();
      document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + expires + '; path=' + path;
    }
  };

  Drupal.homeBranch = {

    // Home branch data.
    data: {
      id: null,
      dontAsk: false,
      lastShowTime: 0
    },

    // Locations list.
    locations: {},

    // Plugins that can be provided by other components.
    // @see openy_home_branch/js/hb-plugins/hb-location-finder.js
    // Drupal.homeBranch.plugins.push.
    plugins: [],

    // Object Initialization.
    init: function () {
      this.data = this.loadFromStorage();

      // Get locations list.
      var self = this;
      if (!drupalSettings.home_branch.hb_menu_selector && !drupalSettings.home_branch.hb_header_lb_selector) {
        return;
      }
      self.locations = drupalSettings.home_branch.hb_menu_selector
        ? drupalSettings.home_branch.hb_menu_selector.locations
        : drupalSettings.home_branch.hb_header_lb_selector.locations;
      setTimeout(function() {
        self.attachPlugins();
      }, 0);
    },

    // Attaches plugins.
    attachPlugins: function () {
      if (this.plugins.length === 0) {
        return;
      }
      Drupal.homeBranch.plugins.forEach(function (plugin, key, arr) {
        plugin.attach(plugin.settings);
      });
      if (!drupalSettings.path.currentPathIsAdmin && this.data['id'] == null && !this.data['dontAsk']) {
        this.showModal();
      }
    },

    // Get property value.
    getValue: function (property) {
      return this.data[property];
    },

    // Set values.
    set: function (id, dontAsk) {
      this.data.id = id;
      this.data.dontAsk = dontAsk;
      this.updateStorage();
    },

    // Set property value.
    setValue: function (property, value) {
      this.data[property] = value;
      this.updateStorage();
    },

    // Set property value.
    setId: function (id) {
      this.setValue('id', id);
    },

    // Get locations list.
    getLocations: function () {
      return this.locations;
    },

    // Move current data to Cookies storage.
    updateStorage: function () {
      document.dispatchEvent(new CustomEvent('hb-before-storage-update', { detail: this.data }));
      cookies.set('home_branch', JSON.stringify(this.data), 360, drupalSettings.path.baseUrl);
      document.dispatchEvent(new CustomEvent('hb-after-storage-update', { detail: this.data }));
    },

    // Load data from Cookies storage.
    loadFromStorage: function () {
      var data = cookies.get('home_branch');
      if (data !== undefined) {
        return JSON.parse(data);
      }
      // Return default values if storage not defined.
      return this.data;
    },

    // Request to show modal window.
    showModal: function () {
      // Intentionally empty.
    }
  };

  /**
   * Init home branch storage on load.
   *
   * @type {Drupal~behavior}
   */
  Drupal.behaviors.openyHomeBranchCookiesStorage = {
    attach: function (context, settings) {
      if (typeof Drupal.homeBranch === 'undefined') {
        return;
      }

      once('home-branch-cookies-storage', 'body', context).forEach(function () {
        // Init Home Branch Cookies storage on page load.
        Drupal.homeBranch.init();
      });
    }
  };

})(Drupal, drupalSettings, once);
