/**
 * @file
 * Location finder extension with Home Branch logic.
 */

(function (Drupal, drupalSettings) {

  "use strict";

  /**
   * Add plugin, that related to Branch Page.
   */
  Drupal.homeBranch.plugins.push({
    name: 'hb-loc-selector-branch-page',
    attach: function (settings) {
      const page = document.querySelector('.node--type-branch--use-lb');
      if (page) {
        Drupal.homeBranch.hbPlugin(page, settings);
      }
    },
    settings: {
      selector: '.hb-location-checkbox',
      event: 'change',
      // The checkbox, filled by addMarkup.
      element: null,
      // List of the selector wrappers, filled by addMarkup.
      wrapper: null,
      labelSelector: '.hb-location-checkbox-wrapper label',
      selectedText: drupalSettings.home_branch.hb_loc_selector_branch_lb_page.selectedText,
      notSelectedText: drupalSettings.home_branch.hb_loc_selector_branch_lb_page.notSelectedText,
      placeholderSelector: drupalSettings.home_branch.hb_loc_selector_branch_lb_page.placeholderSelector,
      selectedClass: 'hb-branch-selector--selected',
      init: function () {
        if (!this.element) {
          return;
        }
        const isSelected = this.element.value === Drupal.homeBranch.getValue('id');
        this.element.checked = isSelected;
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
          });
        });
      },
      onChange: function (event, el) {
        if (el.id === this.element.id) {
          // Save selected value in сookies storage.
          Drupal.homeBranch.setId(el.checked ? el.value : null);
        }
      },
      addMarkup: function (context) {
        const id = context.dataset.hbId;

        // Replace branch selector implementation by home branch alternative.
        context.querySelectorAll(this.placeholderSelector).forEach(function (placeholder) {
          placeholder.insertAdjacentHTML('beforeend', '<div class="hb-branch-selector">' +
            '<div class="hb-location-checkbox-wrapper">' +
              '<span class="hb-checkbox-wrapper">' +
                '<input type="checkbox" value="' + id + '" id="hb-location-checkbox-' + id + '" class="hb-location-checkbox hb-location-checkbox-' + id + '">' +
                '<label for="hb-location-checkbox-' + id + '">' + this.selectedText + '</label>' +
              '</span>' +
            '</div>' +
            '<div class="hb-branch-selector-change-wrapper"><a class="hb-branch-selector-change" href="#">Change</a></div>' +
            '</div>');
        }, this);
        // Save created element in plugin.
        this.element = document.querySelector('.hb-location-checkbox-' + id);
        this.wrapper = Array.from(document.querySelectorAll('.hb-branch-selector'));
        this.handleChangeLink();
      }
    }
  });

})(Drupal, drupalSettings);
