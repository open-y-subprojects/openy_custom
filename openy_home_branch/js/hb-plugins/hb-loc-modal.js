/**
 * @file
 * Location finder extension with Home Branch logic.
 */

(function ($, Drupal, drupalSettings) {

  "use strict";

  /**
   * Add plugin, that related to HB Location modal form.
   */
  Drupal.homeBranch.plugins.push({
    name: 'hb-loc-modal',
    attach: function (settings) {
      // Attach plugin instance to hb-loc-modal.
      // @see openy_home_branch/js/hb-plugin-base.js
      Drupal.homeBranch.hbPlugin(document.querySelector('#hb-loc-modal'), settings);
    },
    settings: {
      selector: null,
      event: null,
      element: null,
      listSelector: '#hb-locations-list',
      btnYesSelector: '.action-save',
      btnNoSelector: '.close, .action-cancel',
      modalTitle: drupalSettings.home_branch.hb_loc_modal?.modalTitle,
      modalDescription: drupalSettings.home_branch.hb_loc_modal?.modalDescription,
      dontAskTitle: drupalSettings.home_branch.hb_loc_modal?.dontAskTitle,
      learnMoreText: drupalSettings.home_branch.hb_loc_modal?.learnMoreText,
      delay: drupalSettings.home_branch.hb_loc_modal?.modalDelay,
      init: function () {
        if (!this.element) {
          return;
        }

        const selected = Drupal.homeBranch.getValue('id');
        if (selected) {
          this.element.querySelector('#hb-locations-list').value = selected;
        }
      },
      appendOptions: function () {
        const locationList = this.element.querySelector('#hb-locations-list');
        Object.entries(Drupal.homeBranch.getLocations()).forEach(function ([locationId, locationName]) {
          locationList.insertAdjacentHTML('beforeend', '<option value="' + locationId + '">' + locationName + '</option>');
        });
      },
      handleDontAsk: function () {
        const dontAskCheckbox = this.element.querySelector('#hb-dont-ask-checkbox');
        dontAskCheckbox.toggleAttribute('checked', Boolean(Drupal.homeBranch.getValue('dontAsk')));
      },
      bindButtons: function () {
        const self = this;
        const dontAskCheckbox = self.element.querySelector('#hb-dont-ask-checkbox');
        const onClick = function (selector, handler) {
          self.element.querySelectorAll(selector).forEach(function (button) {
            button.addEventListener('click', handler);
          });
        };
        onClick(self.btnYesSelector, function () {
          const value = self.element.querySelector(self.listSelector).value;
          Drupal.homeBranch.setValue('id', value === 'null' ? null : value);
          Drupal.homeBranch.setValue('dontAsk', dontAskCheckbox.checked);
          self.hide();
        });
        onClick(self.btnNoSelector, function () {
          self.hide();
        });
        onClick('.open-learn-more', function () {
          self.element.classList.add('modal-content__learn_more');
        });
        onClick('.close-learn-more', function () {
          self.element.classList.remove('modal-content__learn_more');
        });
        self.element.querySelector('#hb-locations-list').addEventListener('change', function () {
          // Set don't ask checkbox on location select.
          dontAskCheckbox.checked = true;
        });
      },
      hide: function () {
        this.element.classList.add('hidden');
        // Bootstrap 4 modal is a jQuery plugin.
        $(this.element).modal('hide');
      },
      show: function (forceShow) {
        const timestamp = Math.floor(Date.now() / 1000);
        const lastShowTime = Drupal.homeBranch.getValue('lastShowTime');
        const allowToShow = Number(timestamp) > Number(lastShowTime) + Number(this.delay);
        if (this.areCookiesEnabled() && (allowToShow || forceShow)) {
          this.element.classList.remove('hidden');
          Drupal.homeBranch.setValue('lastShowTime', timestamp);
          $(this.element).modal('show');
        }
      },
      addMarkup: function (context) {
        // Save created element in plugin.
        this.element = Drupal.homeBranch.createElement('<div id="hb-loc-modal" class="hidden">' +
          '<div class="hb-loc-modal__modal" tabindex="-1" role="dialog">' +
            '<div class="modal-content">' +
              '<div class="hb-loc-modal__modal--header">' +
                '<h4><strong>' + this.modalTitle + '</strong></h4>' +
                '<button type="button" class="close"><span aria-hidden="true">&times;</span></button>' +
              '</div>' +
              '<div class="hb-loc-modal__modal--body">' +
                '<div>' +
                  this.modalDescription + '<br>' +
                  '<button type="button" class="btn btn-link open-learn-more">Learn more</button>' +
                '</div>' +
                '<div class="form">' +
                  '<select id="hb-locations-list" required class="form-select form-control">' +
                    '<option value="null" selected>Select location</option>' +
                  '</select>' +
                  '<div class="dont-ask hb-checkbox-wrapper">' +
                    '<input type="checkbox" id="hb-dont-ask-checkbox">' +
                    '<label for="hb-dont-ask-checkbox">' + this.dontAskTitle + '</label>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="hb-loc-modal__modal--footer">' +
                '<button class="btn btn-lg btn-default action-cancel">No</button>' +
                '<button class="btn btn-lg btn-success action-save">Yes</button>' +
              '</div>' +
              '<div class="hb-loc-modal__modal--learn-more">' +
                '<div class="learn-more-title">' +
                    '<h4 class="learn-more-title--label">' + this.modalTitle + '</h4>' +
                    '<button type="button" class="btn btn-link close-learn-more">Close</button>' +
                '</div>' +
                '<div class="learn-more-content">' + this.learnMoreText + '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>');
        document.body.append(this.element);
        this.appendOptions();
        this.handleDontAsk();
        this.bindButtons();

        // Let HomeBranch know how to call the modal window.
        const self = this;
        Drupal.homeBranch.showModal = function (force) {
          self.show(force);
        };
      },
      // Check that cookies enabled in browser.
      areCookiesEnabled: function () {
        try {
          document.cookie = 'cookietest=1';
          const cookiesEnabled = document.cookie.indexOf('cookietest=') !== -1;
          document.cookie = 'cookietest=1; expires=Thu, 01-Jan-1970 00:00:01 GMT';
          return cookiesEnabled;
        }
        catch (e) {
          return false;
        }
      },
    }
  });

})(jQuery, Drupal, drupalSettings);
