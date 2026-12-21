const test=require('node:test');
const assert=require('node:assert/strict');
test('intentional isolated CI gate probe — never merge',()=>assert.fail('intentional failure to verify source gate'));
