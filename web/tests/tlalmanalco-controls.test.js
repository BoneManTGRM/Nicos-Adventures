import {it,expect,vi} from 'vitest';
import {bindJump} from '../games/tlalmanalco/controls.js';

it('jumps on second-finger contact while the movement thumb stays down',()=>{
  const jump=vi.fn(),button={},preventDefault=vi.fn();
  bindJump(button,jump);
  button.onpointerdown({pointerType:'touch',button:0,isPrimary:false,preventDefault});
  expect(jump).toHaveBeenCalledTimes(1);
  expect(preventDefault).toHaveBeenCalledOnce();
  button.onclick({detail:1});
  expect(jump).toHaveBeenCalledTimes(1);
});

it('accepts keyboard and assistive clicks and ignores secondary mouse buttons',()=>{
  const jump=vi.fn(),button={};
  bindJump(button,jump);
  button.onpointerdown({pointerType:'mouse',button:2});
  expect(jump).not.toHaveBeenCalled();
  button.onclick({detail:0});
  expect(jump).toHaveBeenCalledOnce();
});
