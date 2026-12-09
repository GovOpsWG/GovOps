import { describe, expect, it } from "vitest";
import { calculate, examples, type Metric } from "~/features/metrics/examples";

function results(metric: Metric, inputs: string[]) {
  return calculate(metric, inputs)?.map((row) => row.value);
}

describe("fictional metrics examples", () => {
  it("PAC can rise while the verified share stays flat", () => {
    const { initial, variation } = examples.pac;
    expect(results("pac", initial[0])).toEqual([60, 60, 0, 100]);
    expect(results("pac", initial[1])).toEqual([80, 60, 25, 100]);
    expect(results("pac", variation)).toEqual([60, 60, 0, 100]);
  });
  it("does not turn absent evidence into an assessed PAC", () => {
    expect(results("pac", ["0", "0", "3"])).toEqual([null, 0, 100, 3]);
    expect(results("pac", ["0", "0", "0"])).toEqual([null, null, null, 0]);
  });
  it.each(["", "-1", "1.5", "open", "1e3", "NaN", "Infinity"])(
    "rejects an invalid call count %j",
    (value) => {
      expect(calculate("pac", [value, "1", "2"])).toBeNull();
    },
  );
  it("separates estimated value from cash and accounts for additional review", () => {
    const { initial, variation } = examples.acd;
    expect(results("acd", initial[0])).toEqual([1000, -200, 100 / 3, 10000, 6000, 3000]);
    expect(results("acd", initial[1])).toEqual([2500, 100, 250 / 3, 10000, 4500, 3000]);
    expect(results("acd", variation)?.[0]).toBe(1000);
  });
  it("withholds a non-comparable dividend and a zero-investment ROI", () => {
    expect(calculate("acd", examples.acd.initial[0], false)).toBeNull();
    expect(results("acd", ["1", "0", "2", "0", "0", "0", "0"])).toEqual([-80, 0, null, 80, 160, 0]);
  });
  it("retains open changes in completion and excludes them from the mean", () => {
    const { initial, variation } = examples.mtup;
    expect(results("mtup", initial[0])).toEqual([4, 3, 100]);
    expect(results("mtup", initial[1])).toEqual([2, 2, 200 / 3]);
    expect(results("mtup", variation)).toEqual([8, 3, 100]);
  });
  it("includes the exact deadline and distinguishes open from invalid", () => {
    expect(results("mtup", ["168", "169", "open"])).toEqual([168, 1, 100 / 3]);
    expect(results("mtup", ["open", "open", "open"])).toEqual([null, 0, 0]);
    expect(calculate("mtup", ["-1", "open", "0"])).toBeNull();
    expect(calculate("mtup", ["", "open", "0"])).toBeNull();
  });
});
