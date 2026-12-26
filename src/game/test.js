import assert from 'node:assert/strict'
import {resolveMove as m,cellXZ} from './logic.js'
assert.deepEqual(m(0,4),{steps:[],jump:null,end:0})
assert.deepEqual(m(0,6),{steps:[1],jump:null,end:1})
assert.deepEqual(m(1,3),{steps:[2,3,4],jump:14,end:14})
assert.equal(m(96,5).end,96)
assert.equal(m(96,4).end,100)
assert.equal(m(96,2).end,79)
assert.deepEqual(cellXZ(1),[-4.5,4.5])
assert.deepEqual(cellXZ(20),[-4.5,3.5])
assert.deepEqual(cellXZ(100),[-4.5,-4.5])
console.log('all rule tests passed')
