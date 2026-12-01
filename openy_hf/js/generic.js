/**
 * @file
 * HF Javascript routines.
 */

(function (Drupal, drupalSettings) {
  "use strict";

  // Replaces core/js-cookie (removed in Drupal 12); same encoding and path (/) as js-cookie.
  const Cookies = {
    get: function (name) {
      const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
      return match ? decodeURIComponent(match[1]) : undefined;
    },
    set: function (name, value, expires) {
      document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + expires.toUTCString() + '; path=/';
    },
    remove: function (name) {
      this.set(name, '', new Date(0));
    }
  };

  const cookieName = 'openy_fh_dnr';
  const visibleStyle = "visibility:visible;display:inherit;";

  /**
   * Reads the query string into an object.
   *
   * @return {object}
   *   Raw parameter values by name.
   */
  function getUrlVars() {
    const vars = {};
    window.location.search.slice(1).split('&').forEach(function (pair) {
      const parts = pair.split('=');
      vars[parts[0]] = parts[1];
    });
    return vars;
  }

  /**
   * Makes the elements of the configured replacements visible.
   *
   * @param {Element} context
   *   Where to look for the elements.
   * @param {object} replacements
   *   Replacements with a selector each.
   */
  function showReplacements(context, replacements) {
    Object.values(replacements || {}).forEach(function (replacement) {
      context.querySelectorAll(replacement.selector).forEach(function (element) {
        element.setAttribute("style", visibleStyle);
      });
    });
  }

  function renderHeader(context) {
    showReplacements(context, drupalSettings['openy_hf.header_replacements']);
  }

  function renderFooter(context) {
    showReplacements(context, drupalSettings['openy_hf.footer_replacements']);
  }

  /**
   * Do render header & footer.
   *
   * @param {Element} context
   *   Where to look for the elements.
   */
  function doFullRender(context) {
    renderFooter(context);
    renderHeader(context);
  }

  /**
   * Set the cookie if it is not set.
   *
   * @param {string} param
   *   Parameter. Example: hf, f, h.
   * @param {string|undefined} cookie
   *   The cookie value read at the start.
   */
  function setCookie(param, cookie) {
    if (cookie === undefined) {
      const date = new Date();
      date.setTime(date.getTime() + (drupalSettings['openy_hf.cookieLifeTime'] * 1000));
      Cookies.set(cookieName, param, date);
    }
  }

  /**
   * Controls the render of header & footer.
   *
   * @param {Element} context
   *   Where to look for the elements.
   * @param {string} param
   *   Param. Example: fh, h f.
   * @param {string|undefined} cookie
   *   The cookie value read at the start.
   */
  function doPartialRender(context, param, cookie) {
    switch (param) {
      case 'hf':
        setCookie(param, cookie);
        return;
      case 'h':
        setCookie(param, cookie);
        renderFooter(context);
        break;
      case 'f':
        setCookie(param, cookie);
        renderHeader(context);
        break;
      default:
        doFullRender(context);
    }
  }

  /**
   * Registers behaviors related to headerless-footerless architecture.
   */
  Drupal.behaviors.openy_hf = {
    attach: function (context) {
      const cookie = Cookies.get(cookieName);
      const query = getUrlVars();

      // Quickly render the page if there is no query & cookies without cookies being set.
      if (query.dnr === undefined && cookie === undefined) {
        doFullRender(context);
        return;
      }

      // Reset any settings if we 'reset' parameter.
      if (query.dnr === 'reset') {
        doFullRender(context);
        Cookies.remove(cookieName);
        return;
      }

      // Render by cookie setting, else by params and set the cookie.
      doPartialRender(context, cookie !== undefined ? cookie : query.dnr, cookie);
    }
  };

}(Drupal, drupalSettings));
