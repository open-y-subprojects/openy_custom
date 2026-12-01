(function (Drupal, once) {
  'use strict';

  const FORM_SELECTOR = '.openy-schedules-search-form';
  const SELECT_SELECTOR = '.js-form-type-select select';

  function getCookie(name) {
    const nameEQ = name + '=';
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i].trim();
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  }

  /**
   * Updates the browser URL query options and the browser's history.
   *
   * Runs as the response of the schedulesAjaxAction Ajax command.
   *
   * @param {object} parameters
   *   The submitted form values.
   */
  function updateUrl(parameters) {
    const params = [];
    Object.keys(parameters).forEach(function (key) {
      // Skip some form keys.
      if (
        parameters[key].length >= 1 &&
        (
          key === 'location' ||
          (
            parameters[key] !== 'all' &&
            (
              key === 'program' ||
              key === 'category' ||
              key === 'class' ||
              key === 'date' ||
              key === 'time'
            )
          )
        )
      ) {
        params.push(key + '=' + parameters[key]);
      }
      // Handle the display.
      if (key === 'display' && parameters[key] !== 0 && parameters[key] !== null) {
        params.push(key + '=' + parameters[key]);
      }
    });
    history.replaceState({}, '', window.location.pathname + '?' + params.join('&'));
  }

  Drupal.AjaxCommands.prototype.schedulesAjaxAction = function (ajax, response) {
    updateUrl(response.parameters);
  };

  function setReadonly(elements) {
    elements.forEach(function (element) {
      element.setAttribute('readonly', true);
    });
  }

  function removeReadonly(elements) {
    elements.forEach(function (element) {
      element.removeAttribute('readonly');
    });
  }

  function formOf(element) {
    return element.closest(FORM_SELECTOR);
  }

  function selectsOf(form) {
    return form.querySelectorAll(SELECT_SELECTOR);
  }

  function showFilters(form) {
    form.querySelector('.selects-container').classList.remove('hidden-xs');
    form.querySelector('.close-filters').classList.remove('hidden');
    form.querySelector('.filters-container').classList.add('hidden');
  }

  function hideFilters(form) {
    form.querySelector('.selects-container').classList.add('hidden-xs');
    form.querySelector('.add-filters').classList.remove('hidden');
    form.querySelector('.filters-container').classList.remove('hidden');
  }

  function unselectOption(form, id) {
    form.querySelectorAll('select option[value="' + id + '"]').forEach(function (option) {
      option.removeAttribute('selected');
    });
  }

  function submit(form) {
    setReadonly(selectsOf(form));
    form.querySelector('.js-form-submit').click();
  }

  /**
   * Restores the form after the schedules form Ajax request is done.
   */
  function onFormAjaxSuccess() {
    const form = document.querySelector(FORM_SELECTOR);
    if (!form) return;
    removeReadonly(selectsOf(form));
    removeReadonly(form.querySelectorAll('input.openy-schedule-datepicker'));
    const filtersContainer = form.querySelector('.filters-container');
    filtersContainer.classList.add('hidden');
    if (form.querySelector('.filter')) {
      filtersContainer.classList.remove('hidden');
    }
    form.querySelector('.add-filters').classList.remove('hidden');
    form.querySelector('.close-filters').classList.add('hidden');
    form.querySelector('.selects-container').classList.add('hidden-xs');
  }

  function isScheduleFormAjax(ajax) {
    const formId = ajax.element && ajax.element.form && ajax.element.form.querySelector('input[name="form_id"]');
    return Boolean(formId) && formId.value === 'openy_schedules_search_form';
  }

  // Core runs the Ajax commands in a queue, so the form is restored once they are done.
  function wrapAjaxSuccess() {
    const success = Drupal.Ajax.prototype.success;
    Drupal.Ajax.prototype.success = function (response, status) {
      const done = success.call(this, response, status);
      if (!isScheduleFormAjax(this)) return done;
      return Promise.resolve(done).then(function (result) {
        onFormAjaxSuccess();
        return result;
      });
    };
  }

  function bindDisplayToggle(input) {
    input.addEventListener('change', function () {
      setReadonly(selectsOf(formOf(input)));
    });
  }

  function bindDatepicker(input) {
    // Same format as the former datepicker (mm/dd/yy).
    window.flatpickr(input, {
      dateFormat: 'm/d/Y',
      allowInput: true,
      onClose: function () {
        // Make all form elements readonly. AJAX will remove this attribute.
        setReadonly(formOf(input).querySelectorAll('input, select, textarea, button'));
      }
    });
  }

  function bindAddFilters(link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      showFilters(formOf(link));
      link.classList.add('hidden');
    });
  }

  function bindCloseFilters(link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      hideFilters(formOf(link));
      link.classList.add('hidden');
    });
  }

  function bindSelect(select) {
    select.addEventListener('change', function () {
      setReadonly(selectsOf(formOf(select)));
    });
  }

  function bindFilterRemove(link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const form = formOf(link);
      const filter = form.parentElement && form.parentElement.closest('.filter');
      if (filter) filter.remove();
      unselectOption(form, link.dataset.id);
      if (!form.querySelector('.filter')) {
        form.querySelector('.filters-main-wrapper').classList.add('hidden');
      }
      submit(form);
    });
  }

  function bindClear(link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const form = formOf(link);
      form.querySelectorAll('.filters-main-wrapper a.remove').forEach(function (remove) {
        unselectOption(form, remove.dataset.id);
      });
      submit(form);
    });
  }

  // Handle preferred location.
  function applyPreferredBranch(form) {
    setTimeout(function () {
      const preferred_branch = getCookie('openy_preferred_branch');
      const hasLocation = new URLSearchParams(window.location.search).has('location');
      const select = form.querySelector('.js-form-item-location select');
      if (hasLocation || preferred_branch === null || !select) return;
      select.value = preferred_branch;
      select.dispatchEvent(new Event('change', {bubbles: true}));
    }, 0);
  }

  function prevWeekHidden(input) {
    const parts = input.value.split('/');
    const filterDate = new Date(parts[2], parts[0] - 1, parts[1]);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today >= filterDate;
  }

  function togglePrevWeek(group, input) {
    // Only one of the page templates has the previous week link.
    const prevWeek = group.querySelector('.prev-week');
    if (prevWeek) {
      prevWeek.classList.toggle('hidden', prevWeekHidden(input));
    }
  }

  function shiftDate(input, link) {
    const parts = input.value.split('/');
    const date = new Date(parts[2], parts[0] - 1, parts[1]);
    if (link.classList.contains('prev-week')) {
      date.setDate(date.getDate() - 7);
    }
    if (link.classList.contains('next-week')) {
      date.setDate(date.getDate() + 7);
    }
    input.value = date.format('mm/dd/yyyy');
  }

  function bindSessionsGroup(group) {
    const form = document.querySelector(FORM_SELECTOR);
    const input = form && form.querySelector('input[name="date"]');
    if (!input) return;

    togglePrevWeek(group, input);

    group.querySelectorAll('.week-control').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        if (link.classList.contains('week-control-processing')) return;
        shiftDate(input, link);
        submit(form);
        link.classList.add('week-control-processing');
        togglePrevWeek(group, input);
      });
    });
  }

  /**
   * Binds the schedules search form, its datepicker and the week controls.
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Binds each element once, so Ajax-replaced parts of the form get fresh
   *   handlers and the others keep theirs.
   */
  Drupal.behaviors.openy_schedules = {
    attach: function (context) {
      once('openy-schedules-ajax-success', 'html').forEach(wrapAjaxSuccess);

      once('openy-schedules-display', FORM_SELECTOR + ' .js-form-item-display input').forEach(bindDisplayToggle);
      once('openy-schedules-datepicker', FORM_SELECTOR + ' input.openy-schedule-datepicker').forEach(bindDatepicker);
      once('openy-schedules-add-filters', FORM_SELECTOR + ' .add-filters').forEach(bindAddFilters);
      once('openy-schedules-close-filters', FORM_SELECTOR + ' .close-filters').forEach(bindCloseFilters);
      once('openy-schedules-select', FORM_SELECTOR + ' ' + SELECT_SELECTOR).forEach(bindSelect);
      once('openy-schedules-filter-remove', FORM_SELECTOR + ' .filter .remove').forEach(bindFilterRemove);
      once('openy-schedules-clear', FORM_SELECTOR + ' .clear').forEach(bindClear);
      once('openy-schedules-preferred-branch', FORM_SELECTOR).forEach(applyPreferredBranch);
      once('schedule-sessions-group', '.schedule-sessions-group', context).forEach(bindSessionsGroup);
    }
  };

})(Drupal, once);
