describe('testProp', function() {
  var ModernizrProto = {};
  var testProp;
  var testProps;
  var cleanup;
  var sinon;
  var req;

  before(function(done) {

    req = requirejs.config({
      context: Math.random().toString().slice(2),
      baseUrl: '../src',
      paths: {
        sinon: '../node_modules/sinon/pkg/sinon',
        timers: '../test/empty-module',
        'timers/promises': '../test/empty-module',
        fs: '../test/empty-module',
        cleanup: '../test/cleanup'
      }
    });

    define('ModernizrProto', [], function() {return ModernizrProto;});
    define('package', [], function() {return {};});

    req(['cleanup', 'sinon'], function(_cleanup, _sinon) {
      cleanup = _cleanup;
      sinon = _sinon;
      done();
    });
  });

  beforeEach(function(done) {
    testProps = sinon.spy();

    define('testProps', function() {return testProps;});

    req(['testProp'], function(_testProp) {
      testProp = _testProp;
      done();
    });
  });

  it('is a curried version of `testProps`', function() {
    testProp('flexAlign', 'end', true);
    expect(testProps.calledOnce).to.be.equal(true);

    expect(testProps.calledWithExactly(
      ['flexAlign'],
      undefined,
      'end',
      true
    )).to.be.equal(true);
  });

  it('is added to ModernizrProto', function() {
    expect(testProp).to.be.equal(ModernizrProto.testProp);
  });

  after(function() {
    cleanup();
  });
});
