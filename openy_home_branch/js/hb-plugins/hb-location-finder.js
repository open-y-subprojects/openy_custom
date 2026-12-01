/**
 * @file
 * Location finder extension with Home Branch logic.
 */

(function (Drupal, drupalSettings, once) {

  "use strict";

  /**
   * Sort handler for location-finder items.
   *
   * @type {Drupal~behavior}
   */
  Drupal.behaviors.openyHomeBranchLocationFinderSort = {
    attach: function (context, settings) {
      if (!once('openyHomeBranchLocationFinderSort', 'html').length) {
        // Early return avoid changing the indentation
        // for the rest of the code.
        return;
      }
      document.addEventListener('hb-location-finder-sort', function (event) {
        const list = event.detail;
        if (!list) {
          return;
        }
        list.querySelectorAll('.views-row').forEach(function (row) {
          if (Number(row.getAttribute('data-hb-sort')) === -1) {
            list.prepend(row);
          }
        });
      });
    }
  };

  /**
   * Saves the default order of a location teaser for the correct order on change.
   *
   * @param {Element} teaser
   *   Location teaser.
   * @param {number} index
   *   Position of the teaser in the list.
   */
  function saveSortOrder(teaser, index) {
    const row = teaser.closest('.views-row');
    if (!row) {
      return;
    }
    row.setAttribute('data-hb-sort', index);
    row.setAttribute('data-hb-sort-origin', index);
  }

  /**
   * Attaches the plugin to the teasers of one locations list and sorts it.
   *
   * @param {Element} list
   *   Locations list.
   * @param {object} settings
   *   Plugin settings.
   */
  function attachToList(list, settings) {
    const teasers = Array.from(list.querySelectorAll(drupalSettings.home_branch.hb_location_finder.branchTeaserSelector));
    teasers.forEach(saveSortOrder);
    // Attach plugin instance to each location teaser.
    // @see openy_home_branch/js/hb-plugin-base.js
    teasers.forEach(function (teaser) {
      Drupal.homeBranch.hbPlugin(teaser, settings);
    });

    // Trigger sort after plugin attach.
    document.dispatchEvent(new CustomEvent('hb-location-finder-sort', { detail: list }));
  }

  /**
   * Add plugin, that related to Location Finder.
   */
  Drupal.homeBranch.plugins.push({
    name: 'hb-location-finder',
    attach: function (settings) {
      document.querySelectorAll(drupalSettings.home_branch.hb_location_finder.locationsList).forEach(function (list) {
        attachToList(list, settings);
      });
    },
    settings: {
      selector: '.hb-location-checkbox',
      event: 'change',
      element: null,
      branchTeaserSelector: drupalSettings.home_branch.hb_location_finder.branchTeaserSelector,
      selectedText: drupalSettings.home_branch.hb_location_finder.selectedText,
      notSelectedText: drupalSettings.home_branch.hb_location_finder.notSelectedText,
      init: function () {
        if (!this.element) {
          return;
        }
        const isSelected = this.element.value === Drupal.homeBranch.getValue('id');
        const branchEl = this.element.closest(this.branchTeaserSelector);
        const row = branchEl.closest('.views-row');
        this.element.checked = isSelected;
        branchEl.classList.toggle('hb-selected', isSelected);
        branchEl.querySelectorAll('.hb-location-checkbox-wrapper label').forEach(function (label) {
          label.textContent = isSelected ? this.selectedText : this.notSelectedText;
        }, this);
        if (row) {
          row.setAttribute('data-hb-sort', isSelected ? -1 : row.getAttribute('data-hb-sort-origin'));
        }
      },
      onChange: function (event, el) {
        if (el.id === this.element.id) {
          // Save selected value in сookies storage.
          Drupal.homeBranch.setId(el.checked ? el.value : null);
        }
      },
      addMarkup: function (context) {
        const id = context.dataset.hbId;
        const markup = Drupal.homeBranch.createElement('<div class="hb-location-checkbox-wrapper hb-checkbox-wrapper">' +
          '<input type="checkbox" value="' + id + '" id="hb-location-checkbox-' + id + '" class="hb-location-checkbox">' +
          '<label for="hb-location-checkbox-' + id + '">' + this.selectedText + '</label>' +
        '</div>');
        context.append(markup);
        // Save created element in plugin.
        this.element = markup.querySelector('input');
      }
    }
  });

})(Drupal, drupalSettings, once);
