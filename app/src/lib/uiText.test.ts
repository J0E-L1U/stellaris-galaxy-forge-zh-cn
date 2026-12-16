import { describe, expect, it } from "vitest";
import { uiText } from "./uiText";

describe("editor localisation", () => {
  it("uses Stellaris terminology in Simplified Chinese", () => {
    expect(uiText("simp_chinese", "Megastructures")).toBe("巨型结构");
    expect(uiText("simp_chinese", "Civics")).toBe("国民理念");
    expect(uiText("simp_chinese", "Hyperlanes")).toBe("超空间航道");
  });
  it("localises section counts without changing the numbers", () => {
    expect(uiText("simp_chinese", "Flags · 37")).toBe("脚本标记 · 37");
    expect(uiText("simp_chinese", "Link nearby (3)")).toBe("连接邻近恒星系 (3)");
    expect(uiText("english", "Flags · 37")).toBe("Flags · 37");
    expect(uiText("simp_chinese", "custom_name (2)")).toBe("custom_name (2)");
  });
  it("uses the game’s names for space fauna", () => {
    expect(uiText("simp_chinese", "Voidworm scaling")).toBe("虚空虫规模倍率");
    expect(uiText("simp_chinese", "Cutholoid scaling")).toBe("岩居兽规模倍率");
  });
  it("uses the official nomadic trade network term", () => {
    expect(uiText("simp_chinese", "Waylines")).toBe("驿道");
    expect(uiText("simp_chinese", "wayline")).toBe("驿道");
    expect(uiText("english", "Waylines")).toBe("Waylines");
  });
  it("keeps English and untranslated strings unchanged", () => {
    expect(uiText("english", "Megastructures")).toBe("Megastructures");
    expect(uiText("simp_chinese", "untranslated")).toBe("untranslated");
    expect(uiText("simp_chinese", "constructor")).toBe("constructor");
  });
});
