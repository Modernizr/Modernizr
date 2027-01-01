describe('video', function() {
  it('detects AV1 when the browser supports an 8-bit Main profile stream', function() {
    var video = document.createElement('video');
    // The AV1 ISOBMFF specification gives this level 2.1 stream as an example.
    if (!video.canPlayType || video.canPlayType('video/mp4; codecs="av01.0.01M.08"') !== 'probably') {
      this.skip();
    }

    expect(Modernizr.video.av1).to.be.oneOf(['maybe', 'probably']);
  });
});
