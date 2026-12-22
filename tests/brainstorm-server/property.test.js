const { test } = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const { encodeFrame, decodeFrame, OPCODES } = require('../../skills/brainstorming/scripts/server.cjs');

function maskFrame(frame, payload, mask) {
  const headerLength = frame.length - payload.length;
  const masked = Buffer.from(frame);
  masked[1] |= 0x80;
  const maskedPayload = Buffer.alloc(payload.length);
  for (let i = 0; i < payload.length; i += 1) {
    maskedPayload[i] = payload[i] ^ mask[i % 4];
  }
  return Buffer.concat([masked.subarray(0, headerLength), mask, maskedPayload]);
}

test('decodeFrame decodes masked text frames built from encodeFrame', () => {
  fc.assert(
    fc.property(
      fc.uint8Array({ maxLength: 500 }),
      fc.uint8Array({ minLength: 4, maxLength: 4 }),
      (bytes, mask) => {
        const payload = Buffer.from(bytes);
        const frame = maskFrame(encodeFrame(OPCODES.TEXT, payload), payload, mask);
        const decoded = decodeFrame(frame);
        assert.notEqual(decoded, null);
        assert.equal(decoded.opcode, OPCODES.TEXT);
        assert.equal(decoded.bytesConsumed, frame.length);
        assert.deepEqual(decoded.payload, payload);
      },
    ),
    { numRuns: 200 },
  );
});
