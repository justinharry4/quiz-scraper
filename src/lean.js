// console.log("hello world");

// fns: initialize, watchForQuestions, processQuestion,
// fns: getQuestion, getAnswer, answerQuestion, killWatcher

// new features
// close button, hide button, expand button
// retry api call on failure

const WATCH_INTERVAL = 500; // milliseconds

const QUESTION_SELECTOR = "main div > h2";
const OPTIONS_SELECTOR = "main div > h2 ~ div button";

// const QUESTION_SELECTOR = 'main div > label[data-part="label"]';
// const OPTIONS_SELECTOR =
//   'main div > label[data-part="label"] ~ div label span[data-part="item-text"]';

// const GEMINI_API_KEY = import.meta.env.VITE_JAYS_GEMINI_API_KEY;
const GEMINI_API_KEY = import.meta.env.VITE_ADIS_GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-3.1-flash-lite";
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const API_CALL_RETRIES = 3;

const prompt = (questionJSON) =>
  "The following is a multiple choice question presented in JSON format: " +
  `${questionJSON}. Ignore any newline characters or extra whitespace in the ` +
  "text within the JSON object. Provide an answer to the question in the following JSON format: " +
  `{"optionLabel": "A/B/C", "optionText": "text of the option", "certainty": "high/medium/low"}. ` +
  "Only provide the JSON in your response.";

let intervalIds = [];
// let isControlHidden = false;

function initialize() {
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

  // wrapper within main container
  // const wrapper = document.createElement("div");
  // wrapper.id = "qs-controls-wrapper";

  // Object.assign(wrapper.style, {
  //   width: "100%",
  //   height: "100%",
  //   display: "flex",
  //   flexWrap: "wrap",
  //   backgroundColor: "#aca5a580",
  //   justifyContent: "center",
  //   gap: "10px",
  //   padding: "10px",
  //   borderRadius: "6px",
  // });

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
  // const closeButton = document.createElement("button");
  // closeButton.id = "qs-close-btn";
  // closeButton.textContent = "Close";
  // closeButton.addEventListener("click", killWatcherAndClose);

  // Object.assign(closeButton.style, {
  //   backgroundColor: "orange",
  //   padding: "10px",
  //   color: "white",
  //   borderRadius: "4px",
  // });

  // Button to hide controls
  // const hideButton = document.createElement("button");
  // hideButton.id = "qs-hide-btn";
  // hideButton.textContent = "Hide";
  // hideButton.addEventListener("click", toggleControls);

  // Object.assign(hideButton.style, {
  //   backgroundColor: "blue",
  //   padding: "10px",
  //   color: "white",
  //   borderRadius: "4px",
  // });

  // Button to redisplay hidden controls
  // const toggleButton = document.createElement("button");
  // toggleButton.id = "qs-toggle-btn";
  // toggleButton.addEventListener("click", toggleControls);

  // Object.assign(toggleButton.style, {
  //   backgroundColor: "red",
  //   width: "16px",
  //   height: "16px",
  //   borderRadius: "8px",
  //   padding: "0px",
  //   border: "2px solid purple",
  //   position: "absolute",
  //   bottom: "107%",
  //   left: "50%",
  // });

  // container.appendChild(wrapper);
  // container.appendChild(toggleButton);

  container.appendChild(startWatchButton);
  container.appendChild(stopWatchButton);
  // wrapper.appendChild(closeButton);
  // wrapper.appendChild(hideButton);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () =>
      document.body.appendChild(container),
    );
  } else {
    document.body.appendChild(container);
  }
}

// Start watching for questions
function startWatcher() {
  console.log("watching for questions...");
  alert("Click OK to start watching for questions");

  let currentQuestion = null;
  let questionCount = 0;

  const intervalId = setInterval(async () => {
    // console.log("watching..");

    const time1 = Date.now();

    const question = document.querySelectorAll(QUESTION_SELECTOR);
    const options = document.querySelectorAll(OPTIONS_SELECTOR);

    // console.log("q", question);
    // console.log("o", options);

    const isQuestionPage =
      question.length === 1 && [2, 3, 4].includes(options.length);

    const isProcessingQuestion =
      question[0]?.textContent.trim() === currentQuestion;

    if (isQuestionPage && !isProcessingQuestion) {
      const questionObj = getStructuredQuestion(question, options);
      // console.log(questionObj);

      // console.log(`processing question ${questionCount + 1}`);
      console.log("Question:", questionObj.question);

      currentQuestion = questionObj.question;

      const answerObj = await callWithRetries(
        () => getAnswer(questionObj),
        API_CALL_RETRIES,
      );

      if (answerObj) {
        selectAnswer(questionObj, answerObj);
      }

      questionCount++;

      console.log(
        "Took",
        (Date.now() - time1) / 1000,
        `seconds to process question ${questionCount}`,
      );
    }
  }, WATCH_INTERVAL);

  // showWatcherIsActive();
  intervalIds.push(intervalId);
}

// put question and option data in a clean format
function getStructuredQuestion(questionElement, optionElements) {
  const questionObj = { question: questionElement[0].textContent.trim() };
  const letters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

  optionElements.forEach((option, index) => {
    questionObj["option" + letters[index]] = {
      text: option.textContent.trim(),
      element: option,
    };
  });

  return questionObj;
}

// call Gemini API with text prompt to determine correct answer
async function getAnswer(questionObj) {
  const simpleQuestionObj = { question: questionObj.question };
  Object.entries(questionObj).forEach((entry) => {
    if (entry[0] !== "question") {
      simpleQuestionObj[entry[0]] = entry[1].text;
    }
  });

  const url = GEMINI_API_URL;
  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: prompt(JSON.stringify(simpleQuestionObj)),
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          optionLabel: { type: "string" },
          optionText: { type: "string" },
          certainty: { type: "string" },
        },
        required: ["optionLabel", "optionText", "certainty"],
      },
    },
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "x-goog-api-key": GEMINI_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error(`HTTP error response: ${response.status}`);
    }

    const data = await response.json();
    const answerObj = JSON.parse(data.candidates[0].content.parts[0].text);

    return answerObj;
  } catch (err) {
    console.log("Error fetching response.", err);
    throw err;
  }
}

// select correct option in DOM
function selectAnswer(questionObj, answerObj) {
  const label = answerObj.optionLabel.toUpperCase();
  const optionElement = questionObj["option" + label].element;

  optionElement.click();
  optionElement.focus();

  console.log(
    `Option ${label} selected with ${answerObj.certainty} certainty`,
    // optionElement,
  );
}

// Stop watching for questions
function killWatcher() {
  intervalIds.forEach((id) => clearInterval(id));
  intervalIds = [];

  // showWatcherIsInActive();
  alert("Watch Session Ended");

  console.log("Watch session ended.");
}

// stop watching for questions and remove controls from DOM
// function killWatcherAndClose() {
//   killWatcher();

//   const container = document.querySelector("#qs-container");
//   container.remove();
// }

// show/hide controls
// function toggleControls() {
//   console.log("controls toggled");
//   const wrapper = document.querySelector("#qs-controls-wrapper");

//   if (isControlHidden) {
//     wrapper.style.display = "flex";
//   } else {
//     wrapper.style.display = "none";
//   }

//   isControlHidden = !isControlHidden;
// }

// utility function for retrying function calls despite failure
async function callWithRetries(func, retries) {
  let trial = 1;

  while (trial <= retries) {
    try {
      if (trial !== 1) {
        console.log(`Retrying... Trial ${trial}`);
      }

      const result = await func();
      return result;
    } catch (err) {
      trial += 1;
    }
  }
}

// turn floating toggle button green
// function showWatcherIsActive() {
//   const toggleBtn = document.querySelector("#qs-toggle-btn");

//   Object.assign(toggleBtn.style, {
//     backgroundColor: "green",
//   });
// }

// turn floating toggle button red
// function showWatcherIsInActive() {
//   const toggleBtn = document.querySelector("#qs-toggle-btn");

//   Object.assign(toggleBtn.style, {
//     backgroundColor: "red",
//   });
// }

initialize();
