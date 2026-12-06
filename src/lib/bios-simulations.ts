import { biosText } from "./bios-copy.ts";

export type Bit = 0 | 1;
export function writeRegisterFields(
  state: { rw: Bit; event: Bit },
  value: Bit,
) {
  return { rw: value, event: value === 1 ? (0 as Bit) : state.event };
}
export function gpio(
  direction: string,
  active: Bit,
  output: Bit,
  pressed: boolean,
) {
  const level =
    direction === "output" ? output : pressed ? active : ((1 - active) as Bit);
  return { level, active: level === active };
}
export function writeAddress(
  state: { ram: Bit; led: Bit },
  target: string,
  value: Bit,
) {
  return target === "led" ? { ...state, led: value } : { ...state, ram: value };
}
export function lidResult(closed: boolean, policy: string, locale?: string) {
  const t = biosText(locale);
  return closed && policy === "sleep"
    ? t("進入睡眠", "Goes to sleep")
    : t("繼續運作", "Keeps running");
}
