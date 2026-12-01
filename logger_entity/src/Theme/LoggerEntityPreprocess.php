<?php

namespace Drupal\logger_entity\Theme;

use Drupal\Core\Render\Element;

/**
 * Initial preprocess callbacks for the theme hooks of this module.
 *
 * Drupal 12 no longer discovers template_preprocess_HOOK() functions, so each
 * hook declares one of these methods as its 'initial preprocess'.
 *
 * @see https://www.drupal.org/node/3549500
 */
class LoggerEntityPreprocess {

  /**
   * Prepares variables for Logger Entity templates.
   *
   * Default template: logger_entity.html.twig.
   *
   * @param array $variables
   *   An associative array containing:
   *   - elements: An associative array containing the logger entity and its
   *     rendered fields.
   *   - attributes: HTML attributes for the containing element.
   */
  public function preprocessLoggerEntity(array &$variables): void {
    // Helpful $content variable for templates.
    foreach (Element::children($variables['elements']) as $key) {
      $variables['content'][$key] = $variables['elements'][$key];
    }
  }

}
