import { test } from "node:test";
import assert from "node:assert/strict";
import { gpio, writeAddress, lidResult } from "../src/lib/bios-simulations.ts";

test("GPIO 極性改變結果，輸入不受輸出設定控制", () => {
  assert.equal(gpio("output", 1, 1, false).active, true);
  assert.equal(gpio("output", 0, 1, false).active, false);
  assert.deepEqual(gpio("input", 0, 1, true), { level: 0, active: true });
  assert.deepEqual(gpio("input", 0, 0, false), { level: 1, active: false });
});
test("RAM 與 MMIO 寫入只改變各自目標", () => {
  const first = writeAddress({ ram: 0, led: 0 }, "led", 1);
  assert.deepEqual(writeAddress(first, "ram", 1), { ram: 1, led: 1 });
  assert.deepEqual(writeAddress(first, "led", 0), { ram: 0, led: 0 });
  assert.deepEqual(first, { ram: 0, led: 1 });
});
test("相同闔蓋訊號受不同 OS 政策影響", () => {
  assert.equal(lidResult(true, "sleep"), "進入睡眠");
  assert.equal(lidResult(true, "nothing"), "繼續運作");
  assert.equal(lidResult(false, "sleep"), "繼續運作");
});
