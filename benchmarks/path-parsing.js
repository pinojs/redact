'use strict'

const { performance } = require('node:perf_hooks')
const slowRedact = require(process.argv[2] || '../index.js')

const paths = Array.from({ length: 16 }, (_, i) => `secrets.key${i}`)
const object = { secrets: Object.fromEntries(paths.map((_, i) => [`key${i}`, `secret-${i}`])) }
const redact = slowRedact({ paths })
const iterations = Number(process.env.ITERATIONS) || 500000

for (let i = 0; i < 50000; i++) redact(object)

const start = performance.now()
for (let i = 0; i < iterations; i++) redact(object)
const elapsed = performance.now() - start

console.log(`${(iterations / (elapsed / 1000)).toFixed(0)} redactions/sec (${iterations} iterations, ${paths.length} paths, ${elapsed.toFixed(1)} ms)`)
