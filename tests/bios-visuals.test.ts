import { test } from "node:test";
import assert from "node:assert/strict";
import { biosScene, type VisualInput } from "../src/lib/bios-visuals.ts";
import {
  gpio,
  writeAddress,
  writeRegisterFields,
} from "../src/lib/bios-simulations.ts";

const defaults: VisualInput = {
  lesson: 4,
  scenario: 0,
  target: "ram",
  value: 0,
  ram: 0,
  led: 0,
  direction: "output",
  level: 0,
  active: false,
  pressed: false,
  closed: false,
  policy: "sleep",
  board: "A",
  config: "A",
};

test("W1C 寫 0 保持事件、寫 1 清除；清除後寫 0 不會產生新事件", () => {
  const initial = { rw: 1 as const, event: 1 as const };
  const zero = writeRegisterFields(initial, 0);
  assert.deepEqual(zero, { rw: 0, event: 1 });
  const one = writeRegisterFields(initial, 1);
  assert.deepEqual(one, { rw: 1, event: 0 });
  assert.deepEqual(writeRegisterFields(one, 0), { rw: 0, event: 0 });
  assert.deepEqual(initial, { rw: 1, event: 1 });
  const view = biosScene({
    ...defaults,
    ...one,
    lesson: 3,
    value: 1,
    writeCompleted: true,
  });
  assert.equal(view.nodes[1].badge, "LED 亮");
  assert.equal(view.nodes[2].value, "目前值：0");
  assert.ok(view.links.every((link) => link.active));
});

test("韌體與 OS 的 Driver 獨立，缺少非當前環境的 Driver 不改變結果", () => {
  for (const firmwareDriver of [false, true])
    for (const osDriver of [false, true]) {
      for (const scenario of [0, 1]) {
        const view = biosScene({
          ...defaults,
          lesson: 6,
          scenario,
          firmwareDriver,
          osDriver,
        });
        const available = scenario === 0 ? firmwareDriver : osDriver;
        assert.equal(
          view.nodes[2].value,
          `${scenario === 0 ? "BIOS 畫面" : "作業系統內"}${available ? "可取得輸入" : "無法取得輸入"}`,
        );
        assert.ok(view.links.every((link) => link.active === available));
        assert.equal(view.links[0].blocked, !available);
      }
    }
});

test("每次寫入更新對應動畫路徑，RAM 與 LED 各自保留狀態", () => {
  let values = writeAddress({ ram: 0, led: 0 }, "ram", 1);
  const selected = biosScene({
    ...defaults,
    ...values,
    target: "ram",
    value: 1,
    writeCompleted: true,
  });
  assert.equal(selected.nodes[1].value, "目前值：1");
  assert.equal(selected.nodes[2].lit, false);
  assert.deepEqual(
    selected.links.map((l) => l.active),
    [true, false],
  );
  values = writeAddress(values, "led", 1);
  const written = biosScene({
    ...defaults,
    ...values,
    target: "led",
    value: 1,
    writeCompleted: true,
  });
  assert.equal(written.nodes[1].value, "目前值：1");
  assert.equal(written.nodes[2].badge, "LED 亮");
  assert.deepEqual(
    written.links.map((l) => l.active),
    [false, true],
  );
  values = writeAddress(values, "ram", 0);
  const cleared = biosScene({
    ...defaults,
    ...values,
    target: "ram",
    value: 0,
    writeCompleted: true,
  });
  assert.equal(cleared.nodes[1].value, "目前值：0");
  assert.equal(cleared.nodes[2].lit, true);
  assert.deepEqual(
    cleared.links.map((l) => l.active),
    [true, false],
  );
});

test("相同電位在不同極性下改變 LED；Input 改成外部按鈕到 CPU 的讀取圖", () => {
  const high = gpio("output", 1, 1, false);
  const lowActive = gpio("output", 0, 1, false);
  const a = biosScene({ ...defaults, lesson: 7, ...high });
  const b = biosScene({ ...defaults, lesson: 7, ...lowActive });
  assert.equal(a.nodes[1].value, b.nodes[1].value);
  assert.equal(a.nodes[2].lit, true);
  assert.equal(b.nodes[2].lit, false);
  const input = biosScene({
    ...defaults,
    lesson: 7,
    direction: "input",
    pressed: true,
    ...gpio("input", 0, 1, true),
  });
  assert.equal(input.nodes[0].icon, "button");
  assert.equal(input.nodes[1].value, "0 · Low");
  assert.equal(input.nodes[2].value, "判斷：按下");
});

test("壞韌體與錯誤接線阻止動畫穿過故障點，Package 組織圖不畫執行箭頭", () => {
  const bad = biosScene({ ...defaults, lesson: 2, scenario: 2 });
  assert.ok(bad.links.every((l) => l.blocked && !l.active));
  const wiring = biosScene({
    ...defaults,
    lesson: 11,
    board: "C",
    config: "A",
  });
  assert.equal(wiring.nodes[2].lit, false);
  assert.equal(wiring.links[1].blocked, true);
  assert.equal(wiring.links[1].active, false);
  const pkg = biosScene({ ...defaults, lesson: 12 });
  assert.equal(pkg.layout, "package");
  assert.deepEqual(pkg.links, []);
  const ramPath = biosScene({ ...defaults, lesson: 5 });
  assert.deepEqual(
    ramPath.links.map((l) => l.active),
    [true, false],
  );
});
