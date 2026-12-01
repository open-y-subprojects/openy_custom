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
    name: 'hb-loc-selector-branch-page',
    attach: function (settings) {
      // Attach plugin instance to branch header instead of default
      // branch selector.
      // @see openy_home_branch/js/hb-plugin-base.js
      const header = document.querySelector('.branch-header');
      if (header) {
        Drupal.homeBranch.hbPlugin(header, settings);
      }
    },
    settings: {
      selector: '.hb-location-checkbox',
      event: 'change',
      // List of the checkboxes, filled by addMarkup.
      element: null,
      // List of the selector wrappers, filled by addMarkup.
      wrapper: null,
      labelSelector: '.hb-location-checkbox-wrapper label',
      selectedText: drupalSettings.home_branch.hb_loc_selector_branch_page.selectedText,
      notSelectedText: drupalSettings.home_branch.hb_loc_selector_branch_page.notSelectedText,
      placeholderSelector: drupalSettings.home_branch.hb_loc_selector_branch_page.placeholderSelector,
      selectedClass: 'hb-branch-selector--selected',
      init: function () {
        if (!this.element) {
          return;
        }
        const isSelected = this.element[0]?.value === Drupal.homeBranch.getValue('id');
        this.element.forEach(function (checkbox) {
          checkbox.checked = isSelected;
        });
        document.querySelectorAll(this.labelSelector).forEach(function (label) {
          label.textContent = isSelected ? this.selectedText : this.notSelectedText;
        }, this);
        this.wrapper.forEach(function (wrapper) {
          wrapper.classList.toggle(this.selectedClass, isSelected);
        }, this);
      },
      handleChangeLink: function () {
        document.querySelectorAll('.hb-branch-selector-change').forEach(function (link) {
          link.addEventListener('click', function (event) {
            Drupal.homeBranch.showModal(true);
            event.preventDefault();
            event.stopPropagation();
          });
        });
      },
      onChange: function (event, el) {
        // Save selected value in сookies storage.
        Drupal.homeBranch.setId(el.checked ? el.value : null);
      },
      addMarkup: function (context) {
        const id = context.dataset.hbId;
        // Replace branch selector implementation by home branch alternative.
        context.querySelectorAll(this.placeholderSelector).forEach(function (placeholder) {
          placeholder.outerHTML = '<div class="hb-branch-selector">' +
            '<div class="hb-location-checkbox-wrapper">' +
              '<span class="hb-checkbox-wrapper">' +
                '<input type="checkbox" value="' + id + '" id="hb-location-checkbox-' + id + '" class="hb-location-checkbox hb-location-checkbox-' + id + '">' +
                '<label for="hb-location-checkbox-' + id + '">' + this.selectedText + '</label>' +
              '</span>' +
              '<span class="hb-branch-selector-change-wrapper">[<a class="hb-branch-selector-change" href="#">Change</a>]</span>' +
            '</div>' +
          '</div>';
        }, this);
        // Save created element in plugin.
        this.element = Array.from(document.querySelectorAll('.hb-location-checkbox-' + id));
        this.wrapper = Array.from(document.querySelectorAll('.hb-branch-selector'));
        this.handleChangeLink();
      }
    }
  });

})(Drupal, drupalSettings);
