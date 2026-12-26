import {test} from 'node:test';
import assert from 'node:assert/strict';
import {forecast, optimize, mae} from '../public/lab/model.mjs';

test('forecast is bounded, periodic and consistent with optimized plans',()=>{
  for(let h=0;h<24;h++) for(const demand of [60,100,140]) for(let event=0;event<4;event++){
    const p=optimize(h,demand,event);
    assert.ok(p.after>=0 && p.after<=p.base && p.base<=100);
    assert.equal(p.base,forecast(h+24,demand,event));
    assert.equal(p.after,forecast(h,demand,event,p));
  }
});
test('synthetic holdout and flood response',()=>{
  assert.ok(mae<4);
  assert.ok(forecast(18,100,1)>forecast(18,100,0));
});
