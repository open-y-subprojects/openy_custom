(function (Drupal, once) {

  'use strict';

  // The overlay listener is added once, however often the popup opens.
  let overlayClickBlocked = false;

  function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  }

  Drupal.behaviors.openy_popups_autoload = {
    attach: function (context, settings) {
      const popup = this;
      popup._context = context;

      if (context.querySelector('body.page-node-type-class')) {
        const changeLinks = context.querySelectorAll('.edit-class-popup');
        if (typeof popup.get_query_param().location === 'undefined') {
          popup.open_popup();
        } else {
          changeLinks.forEach(function (link) {
            link.classList.remove('hidden');
          });
        }

        once('edit-class-popup', changeLinks).forEach(function (link) {
          link.addEventListener('click', function () {
            popup.open_popup();
          });
        });
      }
      else {
        const preferred_branch = getCookie('openy_preferred_branch');
        if (typeof this.get_query_param().location === 'undefined' && preferred_branch === null) {
          popup.open_popup();
        }
      }
    },

    open_popup: function () {
      const ctx = this._context || document;
      once('location-popup', 'a.location-popup-link', ctx).forEach(function (el) {
        el.click();
      });

      if (!overlayClickBlocked) {
        overlayClickBlocked = true;
        document.addEventListener('click', function (event) {
          if (event.target.matches('body > .ui-widget-overlay')) {
            event.preventDefault();
            event.stopPropagation();
          }
        });
      }
    },

    get_query_param: function () {
      const query_string = {};
      const query = window.location.search.substring(1);
      const pairs = query.split('&');
      for (let i = 0; i < pairs.length; i++) {
        const pair = pairs[i].split('=');
        if (typeof query_string[pair[0]] === 'undefined') {
          query_string[pair[0]] = decodeURIComponent(pair[1]);
        }
        else if (typeof query_string[pair[0]] === 'string') {
          query_string[pair[0]] = [query_string[pair[0]], decodeURIComponent(pair[1])];
        }
        else {
          query_string[pair[0]].push(decodeURIComponent(pair[1]));
        }
      }
      return query_string;
    }
  };

})(Drupal, once);
