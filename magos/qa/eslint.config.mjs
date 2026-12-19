export default [{
  files: ['**/*.js'],
  languageOptions: {ecmaVersion: 'latest', sourceType: 'commonjs'},
  rules: {'no-dupe-keys': 'error', 'no-unreachable': 'error', 'no-dupe-args': 'error', 'no-debugger': 'error', 'no-invalid-regexp': 'error', 'no-unsafe-finally': 'error'}
}];
