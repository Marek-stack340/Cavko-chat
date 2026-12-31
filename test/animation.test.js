const assert = require('node:assert/strict');
const test = require('node:test');
const { createAnimationContest, randomFrames } = require('../animation-game');

test('random emoji animation has eight moving frames', () => {
  const frames = randomFrames();
  assert.equal(frames.length, 8);
  frames.forEach((frame) => {
    assert.equal(frame.length, 64);
    assert.ok(frame.some(Boolean));
  });
});

test('the owner can play but cannot pick their own team', () => {
  const users = new Map([
    ['o', { id: 'o', username: 'sef', role: 'owner' }],
    ['a', { id: 'a', username: 'anna', role: null }]
  ]);
  const winners = [];
  let state;
  const io = { emit: (name, data) => { state = data; }, to: () => ({ emit() {} }) };
  const contest = createAnimationContest({ io, users, accountKey: (name) => name.toLowerCase(), addDiamonds: (name) => winners.push(name) });
  const send = {};
  users.forEach((user, id) => {
    const handlers = {};
    contest.attach({ id, on: (name, handler) => { handlers[name] = handler; }, emit() {} }, () => true);
    send[id] = (name, data) => handlers[name](data);
  });

  send.o('anim:start', { teams: 2 });
  send.o('anim:join');
  send.a('anim:join');
  send.a('anim:random');
  send.a('anim:show');
  assert.equal(state.phase, 'drawing');
  send.o('anim:show');
  send.a('anim:winner', { team: 1 });
  send.o('anim:winner', { team: state.ownerTeam });
  assert.equal(state.phase, 'voting');
  send.o('anim:robot');
  assert.equal(state.judge, 'Chat');
  assert.deepEqual(winners, ['anna']);
});
