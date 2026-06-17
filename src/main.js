import { initializeFullControls } from "./fullFeatured";
import { initializeLeanControls } from "./lean";

let initialize;

if (import.meta.env.VITE_LEAN_MODE === "true") {
  initialize = initializeLeanControls;
} else {
  initialize = initializeFullControls;
}

initialize();
