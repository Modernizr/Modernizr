/*!
{
  "name": "worker type option test",
  "property": "workertypeoption",
  "caniuse":"mdn-api_worker_worker_ecmascript_modules",
  "tags": ["web worker type options", "web worker"],
  "builderAliases": ["worker_type_options"],
  "authors": ["Debadutta Panda"],
  "notes": [{
    "name": "MDN Docs",
    "href": "https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker"
  }]
}
!*/
/* DOC
Detect working status of all Workeroptions
https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker
*/
define(['Modernizr'], function(Modernizr) {
  Modernizr.addTest('workertypeoption', function() {
    if (!('Worker' in window)) {
      return false;
    }

    var isTypeOptionSupported = false;

    try {
      // Browsers that support the option read it when creating the worker
      var options = Object.defineProperty({}, 'type', {
        get: function() {
          isTypeOptionSupported = true;
          return 'module';
        }
      });
      var blob = new Blob(['var message=\'hello\''], {type: 'text/javascript'});
      var url = URL.createObjectURL(blob);

      new Worker(url, options).terminate();
      return isTypeOptionSupported;
    } catch (e) {
      return false;
    }
  });
});
