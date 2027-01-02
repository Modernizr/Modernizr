// Lets configs written for Modernizr v3 keep working with v4.
// TODO: remove the `moved` table in v5
(function() {
  'use strict';

  // v3 path -> v4 path, relative to `feature-detects`
  var moved = {
    'audio': 'audio/audio',
    'battery': 'battery/battery',
    'canvas': 'canvas/canvas',
    'canvastext': 'canvas/text',
    'cookies': 'storage/cookies',
    'customevent': 'event/customevent',
    'eventlistener': 'event/eventlistener',
    'exif-orientation': 'img/exif-orientation',
    'forcetouch': 'event/forcetouch',
    'forms/capture': 'input/capture',
    'forms/fileinput': 'input/fileinput',
    'forms/fileinputdirectory': 'input/fileinputdirectory',
    'forms/formattribute': 'input/formattribute',
    'forms/inputnumber-l10n': 'input/inputnumber-l10n',
    'forms/placeholder': 'input/placeholder',
    'forms/requestautocomplete': 'input/requestautocomplete',
    'forms/validation': 'input/validation',
    'hashchange': 'event/hashchange',
    'indexeddb': 'storage/indexeddb',
    'indexeddbblob': 'storage/indexeddbblob',
    'input': 'input/input',
    'inputsearchevent': 'input/inputsearchevent',
    'inputtypes': 'input/inputtypes',
    'pointerevents': 'event/pointerevents',
    'proximity': 'event/proximity',
    'quota-management-api': 'storage/quota-management-api',
    'svg': 'svg/svg',
    'userdata': 'storage/userdata',
    'video': 'video/video',
    'webgl': 'webgl/webgl'
  };

  // Not mapped automatically, as the replacements set different properties
  var removed = {
    'elem/datalist': {
      property: 'datalistelem',
      hint: 'use `Modernizr.input.list` from `input/input` instead'
    },
    'es6/contains': {
      property: 'contains',
      hint: 'use `Modernizr.es6string` from `es6/string` instead'
    },
    'templatestrings': {
      property: 'templatestrings',
      hint: 'use `Modernizr.stringtemplate` from `es6/string-template` instead'
    },
    'touchevents': {
      property: 'touchevents',
      hint: 'see https://github.com/Modernizr/Modernizr/pull/2432'
    },
    'unicode': {
      property: 'unicode',
      hint: 'see https://github.com/Modernizr/Modernizr/issues/2468'
    }
  };

  function has(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function removedError(paths) {
    var error = new Error(paths.map(function(path) {
      return 'The feature detect `' + path + '` was removed in Modernizr v4, ' + removed[path].hint + '.';
    }).join('\n'));
    error.code = 'MODERNIZR_REMOVED_DETECT';
    return error;
  }

  /**
   * Translates v3 feature detect paths to their v4 location
   *
   * @access private
   * @function resolve
   * @param {string[]} detects - paths, with or without the leading `test/`
   * @param {Function} [warn] - called with a message for each moved detect
   * @returns {string[]} the paths to build
   * @throws {Error} if any of the detects no longer exists
   */
  function resolve(detects, warn) {
    var gone = [];
    var resolved = detects.map(function(detect) {
      var prefix = detect.indexOf('test/') === 0 ? 'test/' : '';
      var path = detect.slice(prefix.length);

      if (has(removed, path)) {
        gone.push(path);
      } else if (has(moved, path)) {
        if (warn) {
          warn('The feature detect `' + path + '` moved to `' + moved[path] + '` in Modernizr v4. ' +
            'Please update your config, the old path will stop working in v5.');
        }
        return prefix + moved[path];
      }
      return detect;
    });

    if (gone.length) {
      throw removedError(gone);
    }

    return resolved;
  }

  /**
   * Returns the error explaining why a detect is missing, looked up by property
   *
   * @access private
   * @function errorForProperty
   * @param {string} property - name of the property the detect used to set
   * @returns {Error|undefined} undefined if no such detect was removed
   */
  function errorForProperty(property) {
    var paths = Object.keys(removed).filter(function(path) {
      return removed[path].property === property;
    });
    return paths.length ? removedError(paths) : undefined;
  }

  var legacyDetects = {
    moved: moved,
    removed: removed,
    resolve: resolve,
    errorForProperty: errorForProperty
  };

  if (typeof define === 'function' && define.amd) {
    define(function() {return legacyDetects;});
  } else {
    module.exports = legacyDetects;
  }
})();
