import { Ui, useUiText } from "../../lib/uiText";
import { useFileSessionStore } from "../../store/fileSessionStore";
import { Dialog } from "../Dialog";
import { HelpLink } from "../HelpLink";
import "./overlays.css";

/** A save whose file something else wrote since it was opened, and the three ways on from it. */
export function ChangedOnDiskDialog() {
  const t = useUiText();
  const shown = useFileSessionStore((s) => s.changedOnDiskPrompt !== null);
  const answer = useFileSessionStore((s) => s.answerChangedOnDisk);
  if (!shown) return null;

  return (
    <Dialog
      className="notice-dialog"
      label={t("The file changed on disk")}
      onClose={() => answer("cancel")}
      onDismiss={() => answer("cancel")}
    >
      <h1>
        The file changed on disk <HelpLink place="changedOnDisk" topic="The file changed on disk" />
      </h1>
      <p>
        Something (probably Stellaris) wrote this file after you opened it. Overwriting keeps that
        newer version as a backup beside it.
      </p>
      <div className="notice-actions">
        <button type="button" autoFocus onClick={() => answer("save_as")}>
          <Ui text="Save As…" />
        </button>
        <button type="button" onClick={() => answer("overwrite")}>
          <Ui text="Overwrite" />
        </button>
        <button type="button" onClick={() => answer("cancel")}>
          <Ui text="Cancel" />
        </button>
      </div>
    </Dialog>
  );
}
