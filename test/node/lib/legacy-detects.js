var root = require('find-parent-dir').sync(__dirname, 'package.json');
var cp = require('child_process');
var fs = require('fs');
var path = require('path');
var chai = require('chai');
var sinon = require('sinon');
var build = require(root + 'lib/build');
var legacyDetects = require(root + 'lib/legacy-detects');
var expect = chai.expect;

var detectExists = function(detect) {
  return fs.existsSync(path.join(root, 'feature-detects', detect + '.js'));
};

describe('cli/legacy-detects', function() {

  describe('tables', function() {
    it('only maps paths that are gone to paths that exist', function() {
      Object.keys(legacyDetects.moved).forEach(function(oldPath) {
        expect(detectExists(oldPath), oldPath).to.equal(false);
        expect(detectExists(legacyDetects.moved[oldPath]), legacyDetects.moved[oldPath]).to.equal(true);
      });
    });

    it('only lists removed detects that are gone', function() {
      Object.keys(legacyDetects.removed).forEach(function(oldPath) {
        expect(detectExists(oldPath), oldPath).to.equal(false);
      });
    });
  });

  it('registers as an AMD module when loaded by the website builder', function() {
    // needs its own process, as the module looks for a global `define`
    var script = 'global.define = function(factory) {' +
      'console.log(factory().resolve(["inputtypes"]).join());' +
      '};' +
      'global.define.amd = {};' +
      'require(' + JSON.stringify(path.join(root, 'lib/legacy-detects')) + ');';
    var result = cp.spawnSync(process.execPath, ['-e', script], {encoding: 'utf8'});
    expect(result.stderr).to.equal('');
    expect(result.stdout.trim()).to.equal('input/inputtypes');
  });

  describe('resolve', function() {
    it('leaves current and unknown paths alone', function() {
      var detects = ['css/boxsizing', 'test/input/inputtypes', 'does/not/exist'];
      var warn = sinon.spy();
      expect(legacyDetects.resolve(detects, warn)).to.deep.equal(detects);
      expect(warn.called).to.equal(false);
    });

    it('maps moved paths, with and without the `test/` prefix, and warns', function() {
      var warn = sinon.spy();
      expect(legacyDetects.resolve(['inputtypes', 'test/canvastext'], warn))
        .to.deep.equal(['input/inputtypes', 'test/canvas/text']);
      expect(warn.callCount).to.equal(2);
      expect(warn.firstCall.args[0]).to.contain('inputtypes').and.to.contain('input/inputtypes');
    });

    it('does not confuse object members with moved paths', function() {
      expect(legacyDetects.resolve(['constructor'])).to.deep.equal(['constructor']);
    });

    it('throws one error naming every removed detect', function() {
      expect(function() {
        legacyDetects.resolve(['test/touchevents', 'templatestrings']);
      }).to.throw(/touchevents[\s\S]*es6\/string-template/);
    });
  });

  describe('build', function() {
    beforeEach(function() {
      sinon.stub(console, 'warn');
    });

    afterEach(function() {
      console.warn.restore();
    });

    it('creates the same file for old and new paths', function(done) {
      var config = {'feature-detects': ['test/canvas', 'test/canvas/blending']};
      build(config, function(oldOutput) {
        expect(console.warn.callCount).to.equal(1);
        expect(config['feature-detects']).to.deep.equal(['test/canvas', 'test/canvas/blending']);
        build({'feature-detects': ['test/canvas/canvas', 'test/canvas/blending']}, function(newOutput) {
          expect(oldOutput).to.equal(newOutput);
          done();
        });
      });
    });

    it('does not warn when `quiet` is set', function(done) {
      build({quiet: true, 'feature-detects': ['test/canvas']}, function() {
        expect(console.warn.called).to.equal(false);
        done();
      });
    });
  });

  describe('bin', function() {
    var run = function(args) {
      return cp.spawnSync(process.execPath, [root + 'bin/modernizr'].concat(args), {encoding: 'utf8'});
    };
    var configPath = root + 'tmp/legacy-config.json';
    var dest = root + 'tmp/legacy-build.js';

    var writeConfig = function(detects) {
      fs.mkdirSync(root + 'tmp', {recursive: true});
      fs.rmSync(dest, {force: true});
      fs.writeFileSync(configPath, JSON.stringify({'feature-detects': detects}));
    };

    it('builds a v3 config and warns on stderr', function() {
      writeConfig(['test/inputtypes']);
      var result = run(['-c', configPath, '-d', dest]);
      expect(result.status).to.equal(0);
      expect(result.stderr).to.contain('input/inputtypes');
      expect(fs.existsSync(dest)).to.equal(true);
    });

    it('prints nothing with --quiet', function() {
      writeConfig(['test/inputtypes']);
      var result = run(['-q', '-c', configPath, '-d', dest]);
      expect(result.status).to.equal(0);
      expect(result.stdout + result.stderr).to.equal('');
    });

    it('explains removed detects without a stack trace', function() {
      writeConfig(['test/touchevents']);
      [['-c', configPath], ['-f', 'touchevents']].forEach(function(args) {
        var result = run(args.concat('-d', dest));
        expect(result.status).to.equal(1);
        expect(result.stderr).to.contain('touchevents').and.to.contain('removed');
        expect(result.stderr).to.not.contain('    at ');
      });
      expect(fs.existsSync(dest)).to.equal(false);
    });
  });
});
