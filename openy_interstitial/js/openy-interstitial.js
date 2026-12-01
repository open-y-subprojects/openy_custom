(function (Drupal, drupalSettings, once) {

  'use strict';

  // The visit counter lives in a session cookie, as the old cookie plugin wrote it.
  const Cookies = {
    get: function (name) {
      const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
      return match ? decodeURIComponent(match[1]) : undefined;
    },
    set: function (name, value) {
      document.cookie = name + '=' + encodeURIComponent(value) + '; path=/';
    }
  };

  const cookieName = 'OpenYInterstitialBlock';
  const dialogSelector = '#interstitial-block';

  /**
   * Counts the visit in the cookie and tells whether the dialog is due.
   *
   * @param {number} showTimes
   *   How many times the dialog is shown to a visitor.
   *
   * @return {boolean}
   *   TRUE while the visitor has seen the dialog fewer than showTimes times.
   */
  function isShowDialog(showTimes) {
    const current = (Cookies.get(cookieName) * 1) || 1;
    if (current > showTimes) {
      return false;
    }

    Cookies.set(cookieName, current + 1);
    return true;
  }

  /**
   * Shows the close button of the dialog again.
   */
  function showCloseButton() {
    document.querySelectorAll('.ui-widget-content').forEach(function (element) {
      element.classList.remove('no-close');
    });
    document.querySelectorAll('.ui-dialog-titlebar-close').forEach(function (button) {
      button.style.display = 'inline-block';
    });
  }

  /**
   * Close dialog by click anywhere outside of it.
   *
   * @param {object} dialog
   *   The Drupal.dialog object.
   */
  function outsideClickCloseDialog(dialog) {
    document.body.addEventListener('click', function (event) {
      const inside = event.target.matches('.ui-dialog, a') || event.target.closest('.ui-dialog');
      if (dialog.open && !inside) {
        dialog.close();
      }
    });
  }

  Drupal.behaviors.openyInterstitialBlock = {
    attach: function (context) {
      once('openy-interstitial', dialogSelector, context).forEach(function (element) {
        // Get values from Interstitial page node.
        const block = drupalSettings.openyInterstitial.InterstitialContentBlock;
        const time = block.time;
        const interaction = block.interaction;

        // Check and update Cookie.
        if (isShowDialog(block.showTimes * 1) === false) {
          const wrapper = document.getElementById('block-interstitialcontentblock');
          if (wrapper) {
            wrapper.style.display = 'none';
          }
          return;
        }

        // Without interaction the close button is hidden while the timer runs.
        const hideClose = time > 0;
        const dialog = Drupal.dialog(element, {
          title: block.title,
          closeOnEscape: false,
          draggable: false,
          width: 800,
          dialogClass: hideClose ? 'no-close' : '',
        });
        dialog.showModal();

        // If time set an interaction = 0 - close dialog after time.
        if (time > 0 && Number(interaction) === 0) {
          setTimeout(function () {
            dialog.close();
          }, time * 1000);
        }

        // If only interaction set - close dialog by Close button and click anywhere outside of the modal.
        if (interaction && time < 1) {
          outsideClickCloseDialog(dialog);
        }

        // If both set - activate close buttons after time seconds.
        if (time > 0 && interaction) {
          setTimeout(function () {
            showCloseButton();
            // Enable close dialog by click outside of it.
            outsideClickCloseDialog(dialog);
          }, time * 1000);
        }
      });
    }
  };

})(Drupal, drupalSettings, once);
