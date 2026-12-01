import test from "node:test";
import assert from "node:assert/strict";
import * as core from "../shared/core.mjs";

test("opening status clearly says today before opening in Moscow", () => {
  assert.equal(typeof core.getBusinessStatus, "function");
  assert.deepEqual(core.getBusinessStatus(new Date("2026-12-01T06:59:00Z")), {
    open: false,
    label: "Сейчас закрыто",
    detail: "Сегодня с 10:00",
    time: "09:59",
  });
});

test("opening status covers the complete interval from 10:00 until 20:00", () => {
  assert.equal(typeof core.getBusinessStatus, "function");
  for (const instant of ["2026-12-01T07:00:00Z", "2026-12-01T16:59:00Z"]) {
    const status = core.getBusinessStatus(new Date(instant));
    assert.equal(status.open, true);
    assert.equal(status.label, "Сейчас открыто");
    assert.equal(status.detail, "Работаем до 20:00");
  }
});

test("closed status says tomorrow after 20:00 instead of suggesting today", () => {
  assert.equal(typeof core.getBusinessStatus, "function");
  const status = core.getBusinessStatus(new Date("2026-12-01T17:00:00Z"));
  assert.equal(status.open, false);
  assert.equal(status.detail, "Завтра с 10:00");
  assert.equal(status.time, "20:00");
});
