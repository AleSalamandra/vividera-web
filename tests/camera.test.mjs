import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getCameraConfig,cameraPosition} from '../lib/camera.mjs';
const json=JSON.parse(readFileSync(new URL('../public/scenes/transforms.json',import.meta.url)));
const c=getCameraConfig(json);
test('original capture calibration',()=>{assert.equal(c.count,90);assert.ok(Math.abs(c.halfX-.004)<1e-8);assert.ok(Math.abs(c.halfY-.002)<1e-8);assert.ok(c.fov>32&&c.fov<33);assert.deepEqual(cameraPosition(c,0,0),c.center);});
test('parallax moves in camera local axes and scales predictably',()=>{let p=cameraPosition(c,1,0,1);assert.ok(Math.abs(Math.hypot(...p.map((v,i)=>v-c.center[i]))-.004)<1e-8);p=cameraPosition(c,0,1,5);assert.ok(Math.abs(Math.hypot(...p.map((v,i)=>v-c.center[i]))-.01)<1e-8);});
