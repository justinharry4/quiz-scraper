import { initializeFullControls } from "./fullFeatured";
import { initializeLeanControls } from "./lean";

// TESTING DATA
// const quizData = {
//   resultId: 1,
//   questions: [
//     {
//       id: "food-001",
//       category: "food",
//       text: "Akara are deep-fried balls made mainly from?",
//       options: [
//         "Rice flour",
//         "Blacked-eyed pea batter",
//         "Cornmeal only",
//         "Yam only",
//       ],
//       correctIndex: 1,
//       source: "04_food_jollof_suya_naija_uk.csv",
//       topic: "food",
//     },
//     {
//       id: "food-002",
//       category: "food",
//       text: "Cheeky quiz host says pick a side fruity fizz or mood in grayscale what wins the room?",
//       options: [
//         "Grayscale only",
//         "Fanta Orange Flavoured and good energy",
//         "Argue till morning",
//         "No drinks allowed",
//       ],
//       correctIndex: 1,
//       source: "fanta_orange_nigeria_coca_cola_quiz.csv",
//       topic: "food",
//     },
//     {
//       id: "food-003",
//       category: "food",
//       text: "Efo riro is a rich vegetable stew associated with which group?",
//       options: [
//         "Yoruba cuisine broadly",
//         "Igbo only",
//         "Hausa only",
//         "Edo only",
//       ],
//       correctIndex: 0,
//       source: "04_food_jollof_suya_naija_uk.csv",
//       topic: "food",
//     },
//     {
//       id: "food-004",
//       category: "food",
//       text: "Egusi soup is thickened with seeds from which plant family?",
//       options: ["Melon / gourd family", "Rice", "Wheat", "Cassava only"],
//       correctIndex: 0,
//       source: "04_food_jollof_suya_naija_uk.csv",
//       topic: "food",
//     },
//     {
//       id: "food-005",
//       category: "food",
//       text: "For Nigerian 18 to 35 what makes a soft drink moment actually social?",
//       options: [
//         "Solo reading Terms of Service",
//         "Fax machines only",
//         "Sips jokes reels and who had the last gulp",
//         "Ignoring everyone",
//       ],
//       correctIndex: 2,
//       source: "fanta_orange_nigeria_coca_cola_quiz.csv",
//       topic: "food",
//     },
//     {
//       id: "food-006",
//       category: "food",
//       text: "For official Nigeria brand drops and news which site is the real plug?",
//       options: [
//         "Only a cooking blog",
//         "coca-cola.com/ng/en",
//         "An old fax manual",
//         "A shoe size chart",
//       ],
//       correctIndex: 1,
//       source: "fanta_orange_nigeria_coca_cola_quiz.csv",
//       topic: "food",
//     },
//     {
//       id: "food-007",
//       category: "food",
//       text: "Gen Z rule if the drink is not colourful on the timeline did the party even happen?",
//       options: [
//         "Lies and slow data",
//         "Only if it is grey",
//         "Facts no printer",
//         "Maybe in 1999 only",
//       ],
//       correctIndex: 2,
//       source: "fanta_orange_nigeria_coca_cola_quiz.csv",
//       topic: "food",
//     },
//     {
//       id: "food-008",
//       category: "food",
//       text: "If bants say you are team flat fizz what is the playful comeback?",
//       options: [
//         "We do not do dull bubbles over here pass the Fanta Orange",
//         "Delete Instagram",
//         "Switch to water forever",
//         "Agree and go home sad",
//       ],
//       correctIndex: 0,
//       source: "fanta_orange_nigeria_coca_cola_quiz.csv",
//       topic: "food",
//     },
//     {
//       id: "food-009",
//       category: "food",
//       text: "If the group chat argues cola-only night versus fruit fizz night which side is the orange wave?",
//       options: [
//         "Fruit fizz with Fanta Orange",
//         "Only brown bubbles forever",
//         "No drinks at all",
//         "Water only meeting",
//       ],
//       correctIndex: 0,
//       source: "fanta_orange_nigeria_coca_cola_quiz.csv",
//       topic: "food",
//     },
//     {
//       id: "food-010",
//       category: "food",
//       text: "In Nigeria Fanta Orange Flavoured sits under which parent company?",
//       options: [
//         "A random corner shop only",
//         "Your cousin's fridge brand",
//         "The Coca-Cola Company",
//         "An unknown soda lab",
//       ],
//       correctIndex: 2,
//       source: "fanta_orange_nigeria_coca_cola_quiz.csv",
//       topic: "food",
//     },
//     {
//       id: "food-011",
//       category: "food",
//       text: "In the UK a takeaway is the same as US?",
//       options: ["Dine-in", "Catering", "To-go / carry-out", "Potluck"],
//       correctIndex: 2,
//       source: "04_food_jollof_suya_naija_uk.csv",
//       topic: "food",
//     },
//     {
//       id: "food-012",
//       category: "food",
//       text: "Jollof rice gets its red colour mainly from what?",
//       options: [
//         "Spinach",
//         "Tomatoes and peppers",
//         "Beetroot",
//         "Food colouring only",
//       ],
//       correctIndex: 1,
//       source: "04_food_jollof_suya_naija_uk.csv",
//       topic: "food",
//     },
//     {
//       id: "sports-001",
//       category: "sports",
//       text: "A cricket Test match can last up to how many days?",
//       options: ["1 day", "5 days", "10 days", "1 hour"],
//       correctIndex: 1,
//       source: "20_sports_beyond_football.csv",
//       topic: "sports",
//     },
//     {
//       id: "sports-002",
//       category: "sports",
//       text: "A Premier League match lasts how many minutes of regulation play?",
//       options: ["80", "85", "90", "95"],
//       correctIndex: 2,
//       source: "03_premier_league_football.csv",
//       topic: "sports",
//     },
//     {
//       id: "sports-003",
//       category: "sports",
//       text: "A regulation football half lasts how many minutes without extra time?",
//       options: ["30 minutes", "40 minutes", "45 minutes", "50 minutes"],
//       correctIndex: 2,
//       source:
//         "bounty_millennial_uk_naija/09_football_fifa_culture_uk_naija.csv",
//       topic: "sports",
//     },
//   ],
// };
// const quizData = {
//   questions: JSON.parse(sessionStorage.getItem("qb_game_state"))
//     .gameQuestions,
// };
// console.log("quizData", quizData);

const remapFetch = () => {
  // FETCH FUNCTION REMAPPING
  const originalFetch = window.fetch;

  window.fetch = async (...args) => {
    const [resource, config] = args;
    const url = resource instanceof Request ? resource.url : resource;
    const method =
      config?.method || (resource instanceof Request ? resource.method : "GET");

    let newConfig = null;

    try {
      const answerUrlPattern = /\/api\/game\/answer$/;
      // const answerUrlPattern = /\/api\/user\/profile\/526$/; // for testing only

      if (answerUrlPattern.test(url)) {
        console.log("original", `${method} ${url}`, config);

        const body = JSON.parse(config.body);
        body.time_remaining_sec = 12;
        newConfig = { ...config, body: JSON.stringify(body) };

        console.log("modified", `${method} ${url}`, newConfig);
      } else {
        console.log(`${method} ${url}`);
      }
    } catch (err) {
      console.log("Error modifying request body", err);
    }

    try {
      const response = await originalFetch(resource, newConfig || config);

      try {
        let bodyText = await response.clone().text();

        // bodyText = JSON.stringify(quizData); // for testing only

        const bodyJson = JSON.parse(bodyText);

        console.log(`${response.status} ${url}`);

        const targetUrlPattern = /\/api\/session\/[^/]+\/questions$/;
        // const targetUrlPattern = /\/api\/session\/active$/; // for testing only
        const targetDiv = document.querySelector("#qs-target-json-res");

        if (targetUrlPattern.test(url) && bodyJson.questions && !targetDiv) {
          const div = document.createElement("div");
          div.id = "qs-target-json-res";

          div.textContent = bodyText;

          Object.assign(div.style, {
            position: "fixed",
            top: "10px",
            left: "60px",
            width: "80px",
            height: "50px",
            overflow: "hidden",
            opacity: "0.2",
            zIndex: "1000",
            backgroundColor: "yellow",
          });

          document.body.append(div);
        }
      } catch (err) {
        console.log("error in target-div", err);
        return response;
      }

      return response;
    } catch (err) {
      console.error(`${url} failed`, err);
      throw err;
    }
  };
};

// remapFetch();

let initialize;

if (import.meta.env.VITE_LEAN_MODE === "true") {
  initialize = initializeLeanControls;
} else {
  initialize = initializeFullControls;
}

initialize();
