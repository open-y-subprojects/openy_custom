# Open Y Home Branch

This module provides Home Branch customization for already existing location 
based parts of the Open Y profile, like programs, schedules, and more.

As Home Branch storage we use cookies (See hb_cookies_storage.js), so any plugin 
can access selected Home Branch location and react on storage change. 

Also, this module provides the concept of HomeBranchLibrary plugins.

## HomeBranchLibrary plugins

HomeBranchLibrary plugins consist of back-end and front-end parts.

__Back-end part__ - Drupal plugin instance (See \Drupal\openy_home_branch\Annotation\HomeBranchLibrary).
This plugin contains the next properties:

1. `Id` - The HomeBranchLibrary plugin ID.
2. `Title` - The human-readable name of the HomeBranchLibrary plugin.
3. `Entity` - For this entity will be attached library that referenced in a plugin.

Plugin instance should provide next methods (See HomeBranchLibraryInterface):

1. `isAllowedForAttaching()` - HomeBranchLibrary plugin rules for attaching to entity.
2. `getLibrary()` - Library name for attaching to entity.
3. `getLibrarySettings()` - library settings that used on front-end (drupalSettings).

You can find examples here - `openy_home_branch/src/Plugin/HomeBranchLibrary/*`

__Front-end part__ - js libraries that provide markup or front-end logic.

For convenience, was created `hb-plugin-base.js`, it provides `Drupal.homeBranch.hbPlugin(target, options)`, plain JavaScript without jQuery. `target` is the element the plugin works with (passed to `addMarkup()` as `context`), or `null`.

This helper is customizable, so you can add your custom settings or arguments.

`hbPlugin` contains some predefined properties and methods, but you can leave them empty by default. For example:

1. `selector` - Selector that related to the event (on-change, on-click). Your plugin can create new
DOM element on the page and in case this element should react on some event - 
add this element selector to this property. Example: `selector: '.hb-location-checkbox'`.

2. `event` - Event that trigger `onChange` function. Additionally to `selector` 
you can set a DOM event, this can be `onChange` or `onClick`. Example - `event: 'change'`.

3. `element` - Storage for created element, this is useful to access element inside functions.

4. `init()` - This function should contain base logic related to plugin instance.

5. `onChange()` - This function should contain change logic related to plugin instance.
This function is related to `selector` and `event`  properties.

6. `addMarkup()` - This function should provide markup related to plugin instance.

All those functions executed automatically:

- `init()` triggered on plugin init and on `hb-after-storage-update` DOM event (a `CustomEvent`, the data is in `event.detail`)

- `onChange()` - triggered on the DOM event that was set in `event` property

- `addMarkup()` - triggered right before plugin init

More examples you can find here - `openy_home_branch/js/hb-plugins/*`

## Storage events

`hb_cookies_storage.js` dispatches `hb-before-storage-update` and `hb-after-storage-update` on `document` as `CustomEvent`s. The home branch data (`id`, `dontAsk`, `lastShowTime`) is in `event.detail`. Before 5.0.0 the events were jQuery events and the data was the second argument of the handler (`function (event, data) {}`), so a listener written for 4.x that reads that argument must read `event.detail` now:

```js
document.addEventListener('hb-after-storage-update', function (event) {
  const homeBranchId = event.detail.id;
});
```

## How to override plugins logic

Most HomeBranchLibrary plugins settings attached to drupalSettings, so we can override this in
the theme_preprocess functions.

Or you can attach to page your custom js file and override plugin here. Example:

```js
  /**
   * Override hb-location-finder.js plugin.
   *
   * @type {Drupal~behavior}
   */
  // First of all we need to find `hb-location-finder` in home branch
  // plugins list.
  Drupal.homeBranch.plugins
    .filter(function (plugin) {
      return plugin.name === 'hb-location-finder';
    })
    .forEach(function (plugin) {
      // Some logic here.
    });

```

More examples with override cases you can find in `openy_hb_override_example` sub-module.

For back-end plugins we need this in Drupal core - https://www.drupal.org/project/drupal/issues/2958184
