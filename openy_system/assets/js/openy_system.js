(function (Drupal, once) {
  "use strict";

  /**
   * Add confirmation message after uninstall package form submit.
   */
  Drupal.behaviors.openy_confirm_form = {
    attach: function (context) {
      once('openy-confirm-form', '#packages-uninstall-confirm', context).forEach(function (button) {
        button.addEventListener('click', function (event) {
          if (!window.confirm(Drupal.t("Are you sure you want to uninstall packages? Data and content from within these packages will be lost."))) {
            event.preventDefault();
            event.stopPropagation();
          }
        });
      });
    }
  };
})(Drupal, once);
