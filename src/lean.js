// BOOTSTRAP CONTROL ELEMENTS

import { clearIntervalIds, startWatcher, appendReselectButtons } from "./core";

export function initializeLeanControls() {
  // top-level container
  const container = document.createElement("div");
  container.id = "qs-container";

  Object.assign(container.style, {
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
  const startWatchButton = document.createElement("button");
  startWatchButton.id = "qs-watch-btn";
  startWatchButton.textContent = "Start";
  startWatchButton.addEventListener("click", startWatcher);

  Object.assign(startWatchButton.style, {
    backgroundColor: "green",
    padding: "10px",
    color: "white",
    borderRadius: "4px",
  });

  // Button to stop watching for questions
  const stopWatchButton = document.createElement("button");
  stopWatchButton.id = "qs-stop-btn";
  stopWatchButton.textContent = "Stop";
  stopWatchButton.addEventListener("click", killWatcher);

  Object.assign(stopWatchButton.style, {
    backgroundColor: "red",
    padding: "10px",
    color: "white",
    borderRadius: "4px",
  });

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

  alert("Watch Ended");

  console.log("Watch ended");
}
