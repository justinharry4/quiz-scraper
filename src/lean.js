// BOOTSTRAP CONTROL ELEMENTS

import {
  clearIntervalIds,
  startWatcher,
  appendReselectButtons,
  createEl,
  resetAnsweredCount,
} from "./core";

export function initializeLeanControls() {
  // top-level container
  const container = createEl("div", "qs-container", null, {
    position: "fixed",
    top: "50px",
    right: "50px",
    width: "150px",
    zIndex: "999999999999999",
    display: "flex",
    flexWrap: "wrap",
    backgroundColor: "#aca5a580",
    justifyContent: "center",
    gap: "15px",
    padding: "10px",
    borderRadius: "6px",
  });

  // Button to start watching for questions
  const startWatchButton = createEl(
    "button",
    "qs-watch-btn",
    "Start",
    {
      backgroundColor: "green",
      padding: "10px",
      color: "white",
      borderRadius: "4px",
    },
    startWatcher,
  );

  // Button to stop watching for questions
  const stopWatchButton = createEl(
    "button",
    "qs-stop-btn",
    "Stop",
    {
      backgroundColor: "red",
      padding: "10px",
      color: "white",
      borderRadius: "4px",
    },
    killWatcher,
  );

  container.appendChild(startWatchButton);
  container.appendChild(stopWatchButton);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () =>
      document.body.appendChild(container),
    );
  } else {
    document.body.appendChild(container);
  }
}

// EVENT HANDLERS
// Stop watching for questions
function killWatcher() {
  clearIntervalIds();

  resetAnsweredCount();

  alert("Watch Ended");

  console.log("Watch ended");
}
