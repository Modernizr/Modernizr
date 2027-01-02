var root = require('find-parent-dir').sync(__dirname, 'package.json');
var build = require(root + 'lib/build');
var chai = require('chai');
var expect = chai.expect;

describe('cli/build', function() {

  it('should build without error', function() {
    expect(function() {build();}).to.not.throw();
  });

  it('should not change the supplied config', function(done) {
    var config = {'feature-detects': ['css/boxsizing']};
    build(config, function() {
      expect(config).to.deep.equal({'feature-detects': ['css/boxsizing']});
      done();
    });
  });

  it('should not leak config values into other objects', function(done) {
    build(JSON.parse('{"__proto__": {"modernizrPolluted": true}}'), function() {
      var polluted = {}.modernizrPolluted;
      delete Object.prototype.modernizrPolluted;
      expect(polluted).to.equal(undefined);
      done();
    });
  });

  describe('custom builds', function(done) {

    it('should build without errors when using a custom build', function() {
      expect(function() {
        build({'feature-detects': ['css/boxsizing']}, done);
      }).to.not.throw();
    });

    it('should include the requested options', function(done) {
      build({'feature-detects': ['css/boxsizing']}, function(file) {
        expect(file).to.contain('boxsizing');
        done();
      });
    });

    it('should exclude options that are not requested', function(done) {
      build({'feature-detects': ['dom/classlist']}, function(file) {
        expect(file).to.contain('classlist');
        expect(file).to.not.contain('boxsizing');
        done();
      });
    });

    it('should strip out DOC comments when `uglify`ing', function(done) {
      var config = {
        minify: true,
        'feature-detects': ['css/boxsizing']
      };

      build(config, function(file) {
        expect(file).to.not.contain('Box Sizing');
        done();
      });
    });

    it('should inject the proper classPath when configured', function(done) {
      var prefix = 'TEST_PREFIX';
      var config = {
        classPrefix: prefix,
        setClasses: true
      };
      var configRE = /_config:\s*?({[^}]*})/m;

      build(config, function(file) {
        var parsedConfig = file.match(configRE);
        parsedConfig = JSON.parse(parsedConfig[1].replace(/'/g, '"'));
        expect(parsedConfig.classPrefix).to.be.equal(prefix);
        done();
      });
    });

    it('should inject the proper classPath when configured and minified', function(done) {
      var prefix = 'TEST_PREFIX';
      var config = {
        classPrefix: prefix,
        setClasses: true,
        minify: true
      };
      var configRE = /_config:\s*?({[^}]*})/m;

      build(config, function(file) {
        var parsedConfig = file.match(configRE);
        //use eval because the minified code creates non valid JSON.
        // eslint-disable-next-line
        parsedConfig = eval('(' + parsedConfig[1].replace(/'/g, '"') + ')');
        expect(parsedConfig.classPrefix).to.be.equal(prefix);
        done();
      });
    });

    describe('unminified', function() {
      var output;

      before(function(done) {
        var config = {
          'feature-detects': ['css/boxsizing']
        };

        build(config, function(file) {
          output = file;
          done();
        });
      });

      it('strips out the modernizr-init/build `define` section', function() {
        var defineRe = /define\("modernizr-(init|build)"\)/m;
        expect(defineRe.test(output)).to.be.equal(false);
      });

      it('strips out the `define` section', function() {
        var docRe = /define\(.*?\{/;
        expect(docRe.test(output)).to.be.equal(false);
      });

      it('strips out the `require` section', function() {
        var requireRe = /require[^\{\r\n]+\{/;
        expect(requireRe.test(output)).to.be.equal(false);
      });

      it('replaces __VERSION__ ', function() {
        expect(output).to.not.contain('__VERSION__');
      });
    });

    describe('scriptGlobalName', function() {

      it('should inject modernizr onto window by default', function(done) {
        var config = {
          'feature-detects': ['css/boxsizing']
        };
        build(config, function(file) {
          expect(file).to.contain('})(window, window, document);');
          done();
        });
      });

      it('should inject modernizr onto custom window global when specified', function(done) {
        var config = {
          'scriptGlobalName': 'window.awesomeco',
          'feature-detects': ['css/boxsizing']
        };
        build(config, function(file) {
          expect(file).to.contain('})(window.awesomeco, window, document);');
          done();
        });
      });
    });

    describe('minified', function() {
      var output;

      before(function(done) {
        var config = {
          'feature-detects': ['css/boxsizing'],
          minify: true
        };

        build(config, function(file) {
          output = file;
          done();
        });
      });

      it('strips out the modernizr-init/build `define` section', function() {
        var defineRe = /define\("modernizr-(init|build)"\)/m;
        expect(defineRe.test(output)).to.be.equal(false);
      });

      it('strips out the `define` section', function() {
        var docRe = /define\(.*?\{/;
        expect(docRe.test(output)).to.be.equal(false);
      });

      it('strips out the `require` section', function() {
        var requireRe = /require[^\{\r\n]+\{/;
        expect(requireRe.test(output)).to.be.equal(false);
      });

      it('replaces __VERSION__ ', function() {
        expect(output).to.not.contain('__VERSION__');
      });
    });
  });
});
