/**
 * Loads TypeScript data modules (data/legal/documents.ts) from plain Node without extra deps,
 * by transpiling them with the repo's own typescript package.
 * Used by scripts/build-static-public-pages.js.
 */
const fs = require('fs')
const path = require('path')
const Module = require('module')
const ts = require('typescript')

const root = path.join(__dirname, '..')

// Resolve extensionless relative imports to .ts (documents.ts -> constants/AppConfig).
const origResolve = Module._resolveFilename
Module._resolveFilename = function (request, parent, ...rest) {
  if (request.startsWith('.') && !path.extname(request) && parent && parent.filename) {
    const candidate = path.resolve(path.dirname(parent.filename), request + '.ts')
    if (fs.existsSync(candidate)) return candidate
  }
  return origResolve.call(this, request, parent, ...rest)
}

if (!require.extensions['.ts']) {
  require.extensions['.ts'] = function (mod, filename) {
    const source = fs.readFileSync(filename, 'utf8')
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
      },
      fileName: filename,
    })
    mod._compile(outputText, filename)
  }
}

function loadTs(file) {
  return require(path.resolve(root, file))
}

module.exports = { loadTs, root }
