/*!
{
  "name": "JPEG XL",
  "async": true,
  "property": "jpegxl",
  "caniuse": "jpegxl",
  "tags": ["image"]
}
!*/
/* DOC
Test for JPEG XL support
*/
define(['Modernizr', 'addTest'], function(Modernizr, addTest) {
  Modernizr.addAsyncTest(function() {
    var image = new Image();

    image.onload = image.onerror = function() {
      addTest('jpegxl', image.width === 2);
    };

    image.src = 'data:image/jxl;base64,/woIkAEAE4gCALQAtZ8gAAAVKqOMG7yc6/nyQ4fFtI3rDG21bWEJY7O9MEhIOGwY4s3xwRCTShIA';
  });
});
