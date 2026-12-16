import { describe, expect, it } from "vitest";
import { uiText } from "./uiText";

describe("editor localisation", () => {
  it("uses Stellaris terminology in Simplified Chinese", () => {
    expect(uiText("simp_chinese", "Megastructures")).toBe("巨型结构");
    expect(uiText("simp_chinese", "Civics")).toBe("国民理念");
    expect(uiText("simp_chinese", "Hyperlanes")).toBe("超空间航道");
  });
  it("keeps English and untranslated strings unchanged", () => {
    expect(uiText("english", "Megastructures")).toBe("Megastructures");
    expect(uiText("simp_chinese", "untranslated")).toBe("untranslated");
    expect(uiText("simp_chinese", "constructor")).toBe("constructor");
  });
});
