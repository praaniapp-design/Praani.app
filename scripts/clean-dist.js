/**
 * Remove dist/ before web export so hashed bundles and index.html stay in sync.
 */
const fs = require('fs')
const path = require('path')

const dist = path.join(__dirname, '..', 'dist')
fs.rmSync(dist, { recursive: true, force: true })
console.log('Removed dist/')
