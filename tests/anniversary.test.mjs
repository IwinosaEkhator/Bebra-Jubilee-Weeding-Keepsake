import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { elapsedMarriage, lagosDate } from '../src/anniversary.ts';
test('calendar anniversaries clamp short months and handle leap years', () => {
  assert.deepEqual(elapsedMarriage({year:2026,month:9,day:28}),{years:0,months:0,days:0});
  assert.deepEqual(elapsedMarriage({year:2026,month:10,day:28}),{years:0,months:0,days:0});
  assert.deepEqual(elapsedMarriage({year:2027,month:1,day:28}),{years:0,months:3,days:0});
  assert.deepEqual(elapsedMarriage({year:2027,month:2,day:1}),{years:0,months:3,days:1});
  assert.deepEqual(elapsedMarriage({year:2028,month:1,day:29}),{years:1,months:3,days:1});
  assert.deepEqual(elapsedMarriage({year:2028,month:10,day:28}),{years:2,months:0,days:0});
});
test('Lagos day changes at UTC 23:00', () => {
  assert.deepEqual(lagosDate(new Date('2026-12-31T22:59:00Z')),{year:2026,month:11,day:31});
  assert.deepEqual(lagosDate(new Date('2026-12-31T23:00:00Z')),{year:2027,month:0,day:1});
});
