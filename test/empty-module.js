// Placeholders for the Node-only modules (timers, timers/promises, fs) that
// sinon's AMD build declares as dependencies but never needs in the browser.
define('timers', {});
define('timers/promises', {});
define('fs', {});
