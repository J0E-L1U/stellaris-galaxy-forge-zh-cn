import { useUiText, useUiLanguage } from "../../lib/uiText";
import { open } from "@tauri-apps/plugin-dialog";
import { useEffect, useRef, useState } from "react";
import { LOCATE_USER_DIR, lacksPlayset, USER_DIR_LABEL, userDirShown } from "../../lib/userDir";
import {
  GAME_LANGUAGES,
  GAME_LANGUAGE_LABELS,
  useGameDataStore,
} from "../../store/gameDataStore";
import { HelpLink } from "../HelpLink";
import "./open.css";

const EXPLANATION =
  "The editor reads definitions, localisation and art from your Stellaris install. " +
  "With them, systems, planets and empires show their in-game names, icons and colours, " +
  "mods are recognised, and scripted systems are classified. Nothing is copied out of the " +
  "install. It takes a few seconds at each start.";

/** First launch: the one card that decides whether game data is read, before anything is. */
export function Setup() {
  const t = useUiText();
  const uiLanguage = useUiLanguage((s) => s.language);
  const setUiLanguage = useUiLanguage((s) => s.setLanguage);
  const language = useGameDataStore((s) => s.language);
  const setLanguage = useGameDataStore((s) => s.setLanguage);
  const status = useGameDataStore((s) => s.status);
  const error = useGameDataStore((s) => s.error);
  const installPath = useGameDataStore((s) => s.installPath);
  const setInstallPath = useGameDataStore((s) => s.setInstallPath);
  const continueSetup = useGameDataStore((s) => s.continueSetup);
  const load = useGameDataStore((s) => s.load);
  const summary = useGameDataStore((s) => s.summary);
  const userDir = useGameDataStore((s) => s.userDir);
  const userDirRefusal = useGameDataStore((s) => s.userDirRefusal);
  const chooseUserDir = useGameDataStore((s) => s.chooseUserDir);
  const forgetUserDir = useGameDataStore((s) => s.forgetUserDir);
  const [wanted, setWanted] = useState(true);
  const go = useRef<HTMLButtonElement>(null);
  const notFound = status === "error";
  const shownDir = userDirShown(summary, userDir);
  const loading = status === "loading";
  const noPlayset = lacksPlayset(summary);

  useEffect(() => go.current?.focus(), []);

  const change = async () => {
    const picked = await open({ directory: true, multiple: false, title: "Locate Stellaris" });
    if (typeof picked !== "string") return;
    if (notFound) await load(picked);
    else setInstallPath(picked);
  };

  const changeUserDir = async () => {
    const picked = await open({ directory: true, multiple: false, title: LOCATE_USER_DIR });
    if (typeof picked === "string") await chooseUserDir(picked);
  };

  return (
    <div className="launch">
      <form
        className="setup-card"
        onSubmit={(e) => {
          e.preventDefault();
          void continueSetup(wanted);
        }}
      >
        <h1>
          {t(notFound ? "Stellaris was not found" : "Before you start")}{" "}
          <HelpLink place="gameDataSetup" topic="Game data" />
        </h1>
        {notFound && error && <div className="error-box">{error}</div>}
        <label className="setup-check">
          <input
            type="checkbox"
            checked={wanted}
            onChange={(e) => setWanted(e.currentTarget.checked)}
          />
          <span>
            <b>{t("Load Stellaris game data")}</b>
            <span className="setup-why">{t(EXPLANATION)}</span>
          </span>
        </label>
        <div className="setup-install">
          <span className="muted setup-label">{t("Install")}</span>
          <span className="setup-path">
            {installPath ?? <span className="muted">{t("found automatically when you continue")}</span>}
          </span>
          {notFound && <span className="warn">{t("not found")}</span>}
          <button type="button" className="link" onClick={() => void change()}>
            {t(notFound ? "Locate Stellaris…" : "Change install…")}
          </button>
        </div>
        <div className="setup-install">
          <span className="muted setup-label">{t(USER_DIR_LABEL)}</span>
          <span className="setup-path">
            {shownDir?.path ?? (
              <span className="muted">
                {t(summary ? "none found" : "found automatically when you continue")}
              </span>
            )}
          </span>
          {shownDir?.note && <span className="muted">{shownDir.note}</span>}
          {noPlayset && <span className="warn">{t("no mods found")}</span>}
          {!loading && (
            <button type="button" className="link" onClick={() => void changeUserDir()}>
              {t(noPlayset ? `${LOCATE_USER_DIR}…` : "Change folder…")}
            </button>
          )}
          {!loading && userDir !== undefined && (
            <button type="button" className="link" onClick={() => void forgetUserDir()}>
              {t("Use the default folder")}
            </button>
          )}
        </div>
        {userDirRefusal && <div className="error-box">{userDirRefusal}</div>}
        <div className="setup-install">
          <label className="muted setup-label" htmlFor="game-language">
            Game language / 游戏语言
          </label>
          <select
            id="game-language"
            value={language}
            disabled={loading}
            onChange={(e) => {
              const choice = GAME_LANGUAGES.find((value) => value === e.currentTarget.value);
              if (choice) void setLanguage(choice);
            }}
          >
            {GAME_LANGUAGES.map((choice) => (
              <option key={choice} value={choice}>
                {GAME_LANGUAGE_LABELS[choice]}
              </option>
            ))}
          </select>
        </div>
        <div className="setup-install">
          <label className="muted setup-label" htmlFor="ui-language">Interface language / 界面语言</label>
          <select id="ui-language" value={uiLanguage} onChange={(e) => setUiLanguage(e.currentTarget.value === "simp_chinese" ? "simp_chinese" : "english")}>
            <option value="english">English</option>
            <option value="simp_chinese">简体中文</option>
          </select>
        </div>
        <div className="dialog-actions">
          <span className="hint">{t("You can change this later under Game data in the status bar.")}</span>
          <button type="submit" ref={go} disabled={status === "loading"}>
            {t("Continue")}
          </button>
        </div>
      </form>
    </div>
  );
}
