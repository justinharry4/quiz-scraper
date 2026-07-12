// CONFIG VARIABLES
const WATCH_INTERVAL = 500; // 0.5 seconds
const REPEATED_CLICKS_PERIOD = 1000 * 10; // 10 seconds
const REPEATED_CLICKS_INTERVAL = 500; // 0.5 seconds
const CLICK_DELAY = 1000 * 1.3; // 1.3 seconds

const QUESTION_SELECTOR = import.meta.env.VITE_QUESTION_SELECTOR;
const OPTIONS_SELECTOR = import.meta.env.VITE_OPTIONS_SELECTOR;
const OPTIONS_WRAPPER_SELECTOR = import.meta.env.VITE_OPTIONS_WRAPPER_SELECTOR;

const API_CALL_RETRIES = 3;

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-3.1-flash-lite";
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/" +
  GEMINI_MODEL +
  ":generateContent";

const prompt = (questionJSON) =>
  `The following is a multiple choice question presented in JSON format: ` +
  questionJSON +
  `. If no country is mentioned in the question, ` +
  `assume the question is asked in the context of Nigeria. ` +
  `Ignore any newline characters or extra whitespace in the text within the JSON object. ` +
  `Provide an answer to the question in the following JSON format: ` +
  `{"optionLabel": "A/B/C", "optionText": "text of the option", "certainty": "high/medium/low"}. ` +
  `Only provide the JSON in your response.`;

const LETTERS = "ABCDEFGHIJKL";

let intervalIds = [];
let currentOptions = {};

const addIntervalId = (id) => intervalIds.push(id);

export const clearIntervalIds = () => {
  intervalIds.forEach((id) => clearInterval(id));
  intervalIds = [];
};

// FUNCTION REBINDS (OPTIMIZATION TECHNIQUE)
export const qs = document.querySelector.bind(document);
const qsa = document.querySelectorAll.bind(document);
const ce = document.createElement.bind(document);

// UTILITY FUNCTIONS
export function createEl(tag, id, text, styles, clickHandler) {
  const el = ce(tag);
  el.id = id;
  el.textContent = text;
  Object.assign(el.style, styles);

  if (clickHandler) {
    el.addEventListener("click", clickHandler);
  }

  return el;
}

// turn floating toggle button green
function showWatcherIsActive() {
  qs("#qs-toggle-btn").style.backgroundColor = "#0f0";
}

// turn floating toggle button red
export function showWatcherIsInActive() {
  qs("#qs-toggle-btn").style.backgroundColor = "#f00";
}

// CORE QUIZ SCRAPER IMPLEMENTATION

// Start watching for questions
export function startWatcher() {
  console.log("watching...");

  if (import.meta.env.VITE_LEAN_MODE === "true") {
    alert("Start");
  }

  let currentQuestion = null;
  let questionCount = 0;

  const intervalId = setInterval(async () => {
    const time1 = Date.now();

    const question = qsa(QUESTION_SELECTOR);
    const options = qsa(OPTIONS_SELECTOR);

    const isQuestionPage = question.length === 1 && options.length >= 2;

    const isProcessingQuestion =
      question[0]?.textContent.trim() === currentQuestion;

    if (isQuestionPage && !isProcessingQuestion) {
      const questionObj = getStructuredQuestion(question, options);
      // console.log(questionObj);

      // console.log(`processing question ${questionCount + 1}`);
      console.log("Q:", questionObj.question);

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
        "Q" + questionCount + " took " + (Date.now() - time1) / 1000 + "s",
      );
    }
  }, WATCH_INTERVAL);

  if (import.meta.env.VITE_LEAN_MODE === "false") {
    showWatcherIsActive();
  }

  addIntervalId(intervalId);
}

// put question and option data in a clean format
function getStructuredQuestion(questionElement, optionElements) {
  const questionObj = { question: questionElement[0].textContent.trim() };

  let optionIndex = 0;
  currentOptions = {};

  optionElements.forEach((option, index) => {
    const optionText = option.textContent.trim();

    if (optionText != "") {
      questionObj["option" + LETTERS[optionIndex]] = {
        text: optionText,
        element: option,
      };

      currentOptions[LETTERS[optionIndex]] = option;
      optionIndex++;
    }
  });

  if (import.meta.env.VITE_RESELECT_BUTTONS === "true") {
    appendReselectButtons();
  }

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
      throw new Error("Bad res: " + response.status);
    }

    const data = await response.json();
    const answerObj = JSON.parse(data.candidates[0].content.parts[0].text);

    return answerObj;
  } catch (err) {
    console.log("Error.", err);
    throw err;
  }
}

// select correct option in DOM
function selectAnswer(questionObj, answerObj) {
  const label = answerObj.optionLabel.toUpperCase();
  const optionElement = questionObj["option" + label].element;

  const start = Date.now();
  const clicksIntervalId = setInterval(() => {
    if (Date.now() - start < REPEATED_CLICKS_PERIOD) {
      // optionElement.click();
      // optionElement.focus();

      setTimeout(() => {
        optionElement.click();
        optionElement.focus();

        console.log("Delayed Click!");
      }, CLICK_DELAY);

      if (!optionElement.disabled) {
        clearInterval(clicksIntervalId);
      }
    } else {
      clearInterval(clicksIntervalId);
    }
  }, REPEATED_CLICKS_INTERVAL);

  addIntervalId(clicksIntervalId);

  console.log(
    "Opt " + label + " selected",
    // optionElement,
  );
}

// utility function for retrying function calls despite failure
async function callWithRetries(func, retries) {
  let trial = 1;

  while (trial <= retries) {
    try {
      if (trial !== 1) {
        console.log("Retrying.. " + trial);
      }

      const result = await func();
      return result;
    } catch (err) {
      trial += 1;
    }
  }
}

// add option reselect buttons
export function appendReselectButtons() {
  const optionsWrapper = qs(OPTIONS_WRAPPER_SELECTOR);
  const existingReselect = qs("#qs-reselect-c");

  if (!optionsWrapper) return;

  existingReselect?.remove();

  optionsWrapper.style.position = "relative";

  const reselectContainer = createEl("div", "qs-reselect-c", null, {
    position: "absolute",
    top: "0%",
    bottom: "0%",
    right: "0%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    opacity: "50%",
  });

  Object.keys(currentOptions).forEach((label) => {
    const span = createEl(
      "span",
      null,
      label,
      {
        padding: "10px 20px",
        backgroundColor: "#d422dad6",
      },
      reselectOption,
    );

    span.className = "qs-reselect-b";

    reselectContainer.appendChild(span);
  });

  optionsWrapper.appendChild(reselectContainer);
}

function reselectOption(e) {
  const label = e.target.textContent;
  const keys = Object.keys(currentOptions);

  keys.forEach((l) => {
    currentOptions[l].disabled = false;
  });

  currentOptions[label].click();
  currentOptions[label].focus();

  keys.forEach((l) => {
    currentOptions[l].disabled = true;
  });
}
