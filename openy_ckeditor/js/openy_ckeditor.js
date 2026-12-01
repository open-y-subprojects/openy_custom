/**
 * @file
 * openy_ckeditor.js
 *
 * CKEditor Javascript routines.
 */

(function (Drupal) {
  "use strict";

  /**
   * Fill ckeditor table cell padding with value for cellpadding.
   */
  Drupal.behaviors.ckeditorTablePadding = {
    attach: function (context) {
      context.querySelectorAll("table[cellpadding]").forEach(function (table) {
        const padding = table.getAttribute("cellpadding");
        // A bare number is pixels, as in the HTML attribute.
        const value = /^\d+$/.test(padding) ? `${padding}px` : padding;
        table.querySelectorAll("td").forEach(function (cell) {
          cell.style.padding = value;
        });
      });
    }
  };

})(Drupal);
