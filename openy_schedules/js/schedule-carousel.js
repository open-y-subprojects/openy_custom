/**
 * @file
 * Previous and next buttons for the scroll-snap carousel of schedule sessions.
 *
 * The carousel itself is CSS (css/schedule-carousel.css). Without this script
 * the sessions can still be scrolled and tabbed through.
 */

((Drupal, once) => {
  'use strict';

  // A pixel of slack for fractional scroll positions.
  const EDGE_TOLERANCE = 1;

  /**
   * Builds a navigation button.
   *
   * @param {string} direction
   *   Either "prev" or "next".
   * @param {string} label
   *   The translated button text, also used as the accessible name.
   *
   * @return {HTMLButtonElement}
   *   The button.
   */
  function createButton(direction, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `schedule-carousel__button schedule-carousel__button--${direction}`;
    button.textContent = label;
    button.title = label;
    return button;
  }

  /**
   * Width of one page: the visible width plus the gap between slides.
   *
   * @param {HTMLElement} track
   *   The scrolling element.
   *
   * @return {number}
   *   The distance one click scrolls.
   */
  function pageWidth(track) {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return track.clientWidth + gap;
  }

  /**
   * Enables the buttons that can still scroll and hides them without overflow.
   *
   * @param {HTMLElement} track
   *   The scrolling element.
   * @param {HTMLElement} nav
   *   The element holding both buttons.
   */
  function updateButtons(track, nav) {
    const maxScroll = track.scrollWidth - track.clientWidth;
    nav.hidden = maxScroll <= EDGE_TOLERANCE;
    nav.querySelector('.schedule-carousel__button--prev').disabled = track.scrollLeft <= EDGE_TOLERANCE;
    nav.querySelector('.schedule-carousel__button--next').disabled = track.scrollLeft >= maxScroll - EDGE_TOLERANCE;
  }

  /**
   * Scrolls the track by one page in the given direction.
   *
   * @param {HTMLElement} track
   *   The scrolling element.
   * @param {number} direction
   *   -1 for previous, 1 for next.
   */
  function scrollPage(track, direction) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({
      left: direction * pageWidth(track),
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }

  /**
   * Adds the buttons to one carousel.
   *
   * @param {HTMLElement} track
   *   The element with the sessions of one time slot.
   */
  function initCarousel(track) {
    const nav = document.createElement('div');
    nav.className = 'schedule-carousel__nav';
    const prev = createButton('prev', Drupal.t('Previous'));
    const next = createButton('next', Drupal.t('Next'));
    nav.append(prev, next);
    track.after(nav);

    prev.addEventListener('click', () => scrollPage(track, -1));
    next.addEventListener('click', () => scrollPage(track, 1));
    track.addEventListener('scroll', () => updateButtons(track, nav), { passive: true });
    new ResizeObserver(() => updateButtons(track, nav)).observe(track);
    updateButtons(track, nav);
  }

  /**
   * Attaches the buttons to every sessions carousel.
   *
   * @type {Drupal~behavior}
   */
  Drupal.behaviors.openySchedulesCarousel = {
    attach(context) {
      once('schedule-carousel', '.schedule-sessions-group-slider', context).forEach(initCarousel);
    },
  };
})(Drupal, once);
