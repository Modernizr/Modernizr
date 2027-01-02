import js from '@eslint/js';
import jsdoc from 'eslint-plugin-jsdoc';
import globals from 'globals';

export default [
  {
    ignores: ['src/html5shiv.js', 'src/html5printshiv.js', 'test/coverage/**']
  },
  js.configs.recommended,
  jsdoc.configs['flat/recommended'],
  {
    languageOptions: {
      ecmaVersion: 2015,
      sourceType: 'script',
      globals: {
        ...globals.amd,
        ...globals.browser,
        ...globals.node,
        ...globals.mocha,
        DocumentTouch: 'writable',
        Modernizr: 'writable',
        requirejs: 'writable',
        expect: 'writable',
        $: 'writable',
        _: 'writable'
      }
    },
    linterOptions: {
      reportUnusedDisableDirectives: 'off'
    },
    rules: {
      // Keep the pre-ESLint-9 defaults
      'no-unused-vars': ['error', {caughtErrors: 'none'}],
      'no-redeclare': ['error', {builtinGlobals: false}],
      // Added to eslint:recommended in ESLint 9/10. Feature detects intentionally
      // null out DOM references and declare `var`s for eval-based syntax tests.
      'no-useless-assignment': 'off',
      'no-unassigned-vars': 'off',
      'preserve-caught-error': 'off',
      // Keep a blank line between the description and the tags
      'jsdoc/tag-lines': ['warn', 'any', {startLines: 1}],
      // Added to jsdoc/recommended after v50; `Function` and `*` are used throughout src/
      'jsdoc/no-defaults': 'off',
      'jsdoc/reject-any-type': 'off',
      'jsdoc/reject-function-type': 'off',
      // Redundant `!!` in conditions are cleaned up in a follow-up PR
      'no-extra-boolean-cast': 'off',
      'getter-return': ['error', {allowImplicit: true}],
      'jsdoc/check-tag-names': ['error', {definedTags: ['memberOf', 'optionName', 'optionProp']}],
      'jsdoc/require-jsdoc': 'off',
      'no-empty': 'off',
      'no-prototype-builtins': 'off',
      'no-restricted-syntax': ['error',
        {
          selector: "CallExpression[callee.object.name='window'][callee.property.name='getComputedStyle']",
          message: 'Do not use `getComputedStyle`, import and use the `computedStyle` helper'
        }
      ],
      'no-useless-escape': 'off'
    }
  },
  {
    // These end up in the builds as they are, so a single piece of newer syntax
    // stops the whole file from parsing in older browsers
    files: ['feature-detects/**/*.js', 'src/**/*.js'],
    languageOptions: {
      ecmaVersion: 5,
      // Newer globals are fine, detects check for them at runtime
      globals: globals.es2015
    }
  },
  {
    files: ['lib/**/*.js', 'test/node/**/*.js'],
    languageOptions: {
      sourceType: 'commonjs'
    }
  }
];
