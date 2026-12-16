import { Ui, useUiText } from "../../lib/uiText";
import { useFileSessionStore } from "../../store/fileSessionStore";
import { Dialog } from "../Dialog";
import { HelpLink } from "../HelpLink";
import "./overlays.css";

/** What a save found wrong with the map, and the three ways on from it. */
export function SaveIssuesDialog() {
  const t = useUiText();
  const prompt = useFileSessionStore((s) => s.saveIssuesPrompt);
  const answer = useFileSessionStore((s) => s.answerSaveIssues);
  if (prompt === null) return null;
  const { count } = prompt;

  return (
    <Dialog
      className="notice-dialog"
      label={t("Save this map?")}
      onClose={() => answer("cancel")}
      onDismiss={() => answer("cancel")}
    >
      <h1>
        Save this map? <HelpLink place="saving" topic="Saving" />
      </h1>
      <p>
        This map has {count === 1 ? "1 issue" : `${count} issues`} that may change how it plays.
      </p>
      <div className="notice-actions">
        <button type="button" autoFocus onClick={() => answer("review")}>
          <Ui text="View issues" />
        </button>
        <button type="button" onClick={() => answer("save")}>
          <Ui text="Save anyway" />
        </button>
        <button type="button" onClick={() => answer("cancel")}>
          <Ui text="Cancel" />
        </button>
      </div>
    </Dialog>
  );
}
