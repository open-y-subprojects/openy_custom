<?php

namespace Drupal\openy_schedules\Ajax;

use Drupal\Core\Ajax\CommandInterface;

/**
 * Ajax command that updates the page URL with the submitted search values.
 *
 * Handled by Drupal.AjaxCommands.prototype.schedulesAjaxAction in
 * js/openy_schedules.js.
 */
class SchedulesAjaxActionCommand implements CommandInterface {

  /**
   * Constructs a SchedulesAjaxActionCommand object.
   *
   * @param array $parameters
   *   The submitted form values.
   */
  public function __construct(protected array $parameters) {
  }

  /**
   * {@inheritdoc}
   */
  public function render() {
    return [
      'command' => 'schedulesAjaxAction',
      'parameters' => $this->parameters,
    ];
  }

}
