import {
  clearIntervalIds,
  startWatcher,
  showWatcherIsInActive,
  appendReselectButtons,
  createEl,
  qs,
  resetAnsweredCount,
} from "./core";

let isControlHidden = false;

// BOOTSTRAP CONTROL ELEMENTS

export function initializeFullControls() {
  // top-level container
  const container = createEl("div", "qs-container", null, {
    position: "fixed",
    top: "50px",
    right: "50px",
    width: "280px",
    zIndex: "9999999",
  });

  // wrapper within main container
  const wrapper = createEl("div", "qs-controls-wrapper", null, {
    width: "100%",
    height: "100%",
    display: "flex",
    flexWrap: "wrap",
    backgroundColor: "#aca5a580",
    justifyContent: "center",
    gap: "10px",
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

  // Button to remove controls from DOM
  const closeButton = createEl(
    "button",
    "qs-close-btn",
    "Close",
    {
      backgroundColor: "orange",
      padding: "10px",
      color: "white",
      borderRadius: "4px",
    },
    killWatcherAndClose,
  );

  // Button to hide controls
  const hideButton = createEl(
    "button",
    "qs-hide-btn",
    "Hide",
    {
      backgroundColor: "blue",
      padding: "10px",
      color: "white",
      borderRadius: "4px",
    },
    toggleControls,
  );

  // Button to redisplay hidden controls
  const toggleButton = createEl(
    "button",
    "qs-toggle-btn",
    null,
    {
      backgroundColor: "red",
      width: "16px",
      height: "16px",
      borderRadius: "8px",
      padding: "0px",
      border: "2px solid purple",
      position: "absolute",
      bottom: "107%",
      left: "50%",
    },
    toggleControls,
  );

  container.appendChild(wrapper);
  container.appendChild(toggleButton);

  wrapper.appendChild(startWatchButton);
  wrapper.appendChild(stopWatchButton);
  wrapper.appendChild(closeButton);
  wrapper.appendChild(hideButton);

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

  showWatcherIsInActive();

  resetAnsweredCount();

  console.log("Watch ended");
}

// stop watching for questions and remove controls from DOM
function killWatcherAndClose() {
  killWatcher();

  const container = qs("#qs-container");
  container.remove();
}

// show/hide controls
function toggleControls() {
  const wrapper = qs("#qs-controls-wrapper");

  if (isControlHidden) {
    wrapper.style.display = "flex";
  } else {
    wrapper.style.display = "none";
  }

  isControlHidden = !isControlHidden;

  // console.log("In Show/Hide live");
  // fetch("https://reqres.in/api/session/active");
}
