<?php

namespace Drupal\openy_calc\Theme;

use Drupal\Core\Form\FormPreprocess;

/**
 * Initial preprocess callbacks for the theme hooks of this module.
 *
 * Drupal 12 no longer discovers template_preprocess_HOOK() functions, so each
 * hook declares one of these methods as its 'initial preprocess'.
 *
 * @see https://www.drupal.org/node/3549500
 */
class OpenyCalcPreprocess {

  /**
   * Prepares variables for membership type form element templates.
   *
   * Default template: form-element-membership-type.html.twig.
   *
   * @param array $variables
   *   An associative array containing:
   *   - element: An associative array containing the properties of the
   *     element. Properties used: #element_variables, and the ones of
   *     form-element.html.twig.
   */
  public function preprocessFormElementMembershipType(array &$variables): void {
    // The body of template_preprocess_form_element() moved to the
    // FormPreprocess service in Drupal 11.3, which deprecates the function;
    // Drupal 12 removes it.
    if (class_exists(FormPreprocess::class)) {
      \Drupal::service(FormPreprocess::class)->preprocessFormElement($variables);
    }
    else {
      template_preprocess_form_element($variables);
    }
    $variables['element_variables'] = $variables['element']['#element_variables'];
  }

}
