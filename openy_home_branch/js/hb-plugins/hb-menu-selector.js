/**
 * @file
 * Location finder extension with Home Branch logic.
 */

(function (Drupal, drupalSettings) {

  "use strict";

  /**
   * Add plugin, that related to Location Finder.
   */
  Drupal.homeBranch.plugins.push({
    name: 'hb-menu-selector',
    attach: function (settings) {
      // Attach plugin instance to header menu item.
      // @see openy_home_branch/js/hb-plugin-base.js
      Drupal.homeBranch.hbPlugin(document.querySelector('.hb-menu-selector'), settings);
    },
    settings: {
      selector: '.hb-menu-selector',
      event: 'click',
      // List of the menu item links, filled by addMarkup.
      element: null,
      menuSelector: drupalSettings.home_branch.hb_menu_selector?.menuSelector,
      defaultTitle: drupalSettings.home_branch.hb_menu_selector?.defaultTitle,
      init: function () {
        if (!this.element) {
          return;
        }
        const selected = Drupal.homeBranch.getValue('id');
        const title = selected ? Drupal.homeBranch.getLocations()[selected] : this.defaultTitle;
        if (title !== undefined) {
          this.element.forEach(function (link) {
            link.textContent = title;
          });
        }
      },
      onChange: function (event, el) {
        const selected = Drupal.homeBranch.getValue('id');
        if (!selected) {
          // Show HB locations modal.
          Drupal.homeBranch.showModal(true);
        }
        else {
          // Redirect to branch page.
          location.href = drupalSettings.path.baseUrl + 'node/' + selected;
        }
      },
      addMarkup: function (context) {
        const menus = document.querySelectorAll(this.menuSelector);
        menus.forEach(function (menu) {
          menu.insertAdjacentHTML('afterbegin', '<li><a class="hb-menu-selector" href="#">' + this.defaultTitle + '</a></li>');
        }, this);
        // Save created element in plugin.
        this.element = Array.from(menus).flatMap(function (menu) {
          return Array.from(menu.querySelectorAll(this.selector));
        }, this);
      }
    }
  });

})(Drupal, drupalSettings);
