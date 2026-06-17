import { clearIntervalIds, startWatcher, showWatcherIsInActive } from "./core";

let isControlHidden = false;

// BOOTSTRAP CONTROL ELEMENTS

export function initializeFullControls() {
  // top-level container
  const container = document.createElement("div");
  container.id = "qs-container";

  Object.assign(container.style, {
    position: "fixed",
    top: "50px",
    right: "50px",
    width: "280px",
    zIndex: "999999999999999",
  });

  // wrapper within main container
  const wrapper = document.createElement("div");
  wrapper.id = "qs-controls-wrapper";

  Object.assign(wrapper.style, {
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

  // Button to remove controls from DOM
  const closeButton = document.createElement("button");
  closeButton.id = "qs-close-btn";
  closeButton.textContent = "Close";
  closeButton.addEventListener("click", killWatcherAndClose);

  Object.assign(closeButton.style, {
    backgroundColor: "orange",
    padding: "10px",
    color: "white",
    borderRadius: "4px",
  });

  // Button to hide controls
  const hideButton = document.createElement("button");
  hideButton.id = "qs-hide-btn";
  hideButton.textContent = "Hide";
  hideButton.addEventListener("click", toggleControls);

  Object.assign(hideButton.style, {
    backgroundColor: "blue",
    padding: "10px",
    color: "white",
    borderRadius: "4px",
  });

  // Button to redisplay hidden controls
  const toggleButton = document.createElement("button");
  toggleButton.id = "qs-toggle-btn";
  toggleButton.addEventListener("click", toggleControls);

  Object.assign(toggleButton.style, {
    backgroundColor: "red",
    width: "16px",
    height: "16px",
    borderRadius: "8px",
    padding: "0px",
    border: "2px solid purple",
    position: "absolute",
    bottom: "107%",
    left: "50%",
  });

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
  //   intervalIds.forEach((id) => clearInterval(id));
  //   intervalIds = [];
  clearIntervalIds();

  showWatcherIsInActive();

  console.log("Watch session ended.");
}

// stop watching for questions and remove controls from DOM
function killWatcherAndClose() {
  killWatcher();

  const container = document.querySelector("#qs-container");
  container.remove();
}

// show/hide controls
function toggleControls() {
  console.log("controls toggled");
  const wrapper = document.querySelector("#qs-controls-wrapper");

  if (isControlHidden) {
    wrapper.style.display = "flex";
  } else {
    wrapper.style.display = "none";
  }

  isControlHidden = !isControlHidden;
}
