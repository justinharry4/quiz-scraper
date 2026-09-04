// CONFIG VARIABLES
const WATCH_INTERVAL = 500; // 0.5 seconds. (How often to check for new questions)
const REPEATED_CLICKS_PERIOD = 1000 * 10; // 10 seconds. (how long before we stop clicking the selected option)
const REPEATED_CLICKS_INTERVAL = 0; // 0 seconds. (How often to click the selected option within the REPEATED_CLICKS_PERIOD)
const DEFAULT_CLICK_DELAY = 1000 * 0; // 0 seconds. (Delay before clicking the selected option)
const QUICK_ANSWER_CLICK_DELAY = 800; // 0.8 seconds. (Delay before clicking the selected option when using quick answer mode)
const BULK_ANSWERS_DELAY = 2000; // 2 seconds. (Delay between API requests for getting bulk answers)
const TARGET_DATA_WATCH_INTERVAL = 200; // 0.2 seconds. (How often to check for the target data div)

const QUESTION_SELECTOR = import.meta.env.VITE_QUESTION_SELECTOR;
const OPTIONS_SELECTOR = import.meta.env.VITE_OPTIONS_SELECTOR;
const OPTIONS_WRAPPER_SELECTOR = import.meta.env.VITE_OPTIONS_WRAPPER_SELECTOR;

const API_CALL_RETRIES = 3;
const MAX_TOKENS = 500;

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/" +
  GEMINI_MODEL +
  ":generateContent";

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_MODEL = "openai/gpt-oss-120b";
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

// const LLM_PROVIDER = "GEMINI";
// const LLM_PROVIDER = "GROQ";
const LLM_PROVIDER_SINGLE = "GROQ";
const LLM_PROVIDER_BULK = "GROQ";

const constraints =
  "You are a specialized speed trivia engine centered strictly on Nigerian culture, history, geography, lifestyle, and more. " +
  "CRITICAL CONSTRAINTS:" +
  "1. Every answer, reference, and cultural context must be evaluated through a strictly Nigerian lens. " +
  "2. If a question contains ambiguous terms that have different meanings globally versus in Nigeria (e.g., 'NEPA', 'danfo', 'sharp-sharp', 'flex'), interpret them exclusively via Nigerian slang, colloquialisms, or local historical context. " +
  "3. If a multiple-choice question or query involves a location, institution, or historical event, evaluate it based on Nigerian realities (e.g., cities, landmarks, and traditions unique to Nigeria). " +
  "4. If a question is entirely outside Nigerian context or has no valid Nigerian interpretation, you can answer it like a general question. " +
  "OUTPUT FORMAT: " +
  "Must strictly be in the following JSON format: " +
  '{"optionLabel": "A/B/C", "optionText": "text of the option", "certainty": "high/medium/low"}. ' +
  "The string value for the 'optionLabel' field must be a single character like 'A', 'B', 'C', or 'D'. " +
  "Only provide the JSON in your response. No additional text or commentary is allowed. ";

const singleQuestionPrompt = (questionJSON) =>
  constraints +
  `The following is a multiple choice question presented in JSON format: ` +
  questionJSON +
  `Ignore any newline characters or extra whitespace in the text within the JSON object. ` +
  `Provide an answer to the question in JSON format.`;

// const bulkQuestionPrompt = (questionListJSON) =>
//   "You are a specialized speed trivia engine centered strictly on Nigerian culture, history, geography, lifestyle, and more" +
//   "CRITICAL CONSTRAINTS:" +
//   "1. Every answer, reference, and cultural context must be evaluated through a strictly Nigerian lens." +
//   "2. If a question contains ambiguous terms that have different meanings globally versus in Nigeria (e.g., 'NEPA', 'danfo', 'sharp-sharp', 'flex'), interpret them exclusively via Nigerian slang, colloquialisms, or local historical context." +
//   "3. If a multiple-choice question or query involves a location, institution, or historical event, evaluate it based on Nigerian realities (e.g., cities, landmarks, and traditions unique to Nigeria)." +
//   "4. If a question is entirely outside Nigerian context or has no valid Nigerian interpretation, you can answer it like a general question" +
//   "OUTPUT FORMAT:" +
//   "Must strictly be in the following JSON list format:" +
//   '[{questionNumber: "1/2/3", "optionLabel": "A/B/C", "certainty": "high/medium/low"}, ...]' +
//   "The string value for the 'optionLabel' field must be a single character like 'A', 'B', 'C', or 'D'." +
//   "Only provide the JSON in your response. No additional text or commentary is allowed." +
//   "The JSON response should be condensed with no newline, tab, or extra whitespace characters." +
//   `The following is a list of multiple choice questions presented in JSON format: ` +
//   questionListJSON +
//   `Ignore any newline characters or extra whitespace in the text within the JSON object. ` +
//   `Provide an answer to the question in the JSON format decribed above.`;

const LETTERS = "ABCDEFGHIJKL";

let intervalIds = [];
let currentOptions = {};

let answersData = [];
let questionsData = [];
let answeredCount = 0;

// let answerTimes = [];

// const logAvgAnswerTime = () => {
//   const totalTime = answerTimes.reduce((prev, current) => prev + current, 0);
//   const avg = totalTime / answerTimes.length;
//   console.log("Current average answering time: " + avg + "s");
// };

const addIntervalId = (id) => intervalIds.push(id);

export const clearIntervalIds = () => {
  intervalIds.forEach((id) => clearInterval(id));
  intervalIds = [];
};

export const resetAnsweredCount = () => {
  answeredCount = 0;
  answersData = [];
  questionsData = [];
};

const ts = () => {
  const now = new Date();
  return (
    now.getHours() +
    ":" +
    now.getMinutes() +
    ":" +
    now.getSeconds() +
    "." +
    now.getMilliseconds()
  );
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

  const targetWatcherId = setInterval(() => {
    const targetDiv = qs("#qs-target-json-res");

    if (targetDiv) {
      const responseBody = JSON.parse(targetDiv.textContent);
      const rawQuestion = responseBody.questions.map((q) => ({
        questionNumber: q.index + 1,
        questionText: q.text,
        options: q.options,
      }))[0];

      // console.log("rawQuestion", rawQuestion);

      const questionExists = !!questionsData.find(
        (q) => q.questionNumber === rawQuestion.questionNumber,
      );

      // console.log("questionExists", questionExists);

      if (!questionExists) {
        const cleanQuestion = structureSniffedQuestionData(rawQuestion);

        console.log("cleanQuestion", cleanQuestion);

        questionsData.push(cleanQuestion);

        console.log("new question added", questionsData, ts());

        callWithRetries(() => getBulkAnswers(cleanQuestion), API_CALL_RETRIES);
      }
      // clearInterval(targetWatcherId);
    }
  }, TARGET_DATA_WATCH_INTERVAL);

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

      console.log("Q:", questionObj.question, ts());

      currentQuestion = questionObj.question;

      let answerObj = getQuickAnswer();
      const clickDelay = answerObj
        ? QUICK_ANSWER_CLICK_DELAY
        : DEFAULT_CLICK_DELAY;

      let isAnswerSelected = false;

      if (!answerObj) {
        console.log("No quick answer found. Calling LLM API...", ts());

        const answerSelectIntervalId = setInterval(() => {
          if (isAnswerSelected) {
            clearInterval(answerSelectIntervalId);
            return;
          }

          const intervalAnswerObj = getQuickAnswer();

          if (intervalAnswerObj && !isAnswerSelected) {
            selectAnswer(questionObj, intervalAnswerObj, 0);
            isAnswerSelected = true;
            clearInterval(answerSelectIntervalId);

            console.log(
              "Secondary quick answer selected:",
              intervalAnswerObj.optionLabel,
              ts(),
            );
          }
        }, 50);

        addIntervalId(answerSelectIntervalId);

        answerObj = await callWithRetries(
          () => getAnswer(questionObj),
          API_CALL_RETRIES,
        );
      }

      if (answerObj && !isAnswerSelected) {
        selectAnswer(questionObj, answerObj, clickDelay);
        isAnswerSelected = true;
      }

      answeredCount++; // main global count of answered questions

      questionCount++;
      const secondsTaken = (Date.now() - time1) / 1000;
      console.log("Q" + questionCount + " took " + secondsTaken + "s", ts());

      // answerTimes.push(secondsTaken);
      // logAvgAnswerTime();
    }
  }, WATCH_INTERVAL);

  if (import.meta.env.VITE_LEAN_MODE === "false") {
    showWatcherIsActive();
  }

  addIntervalId(targetWatcherId);
  addIntervalId(intervalId);
}

// get Quick Answer
function getQuickAnswer() {
  if (answersData.length === 0) return false;

  try {
    const questionIdx = answeredCount + 1;

    const answerObj = answersData.find(
      (answeredQuestion) =>
        Number(answeredQuestion.questionNumber) === questionIdx,
    );
    // console.log("answerObj", answerObj, "questionIdx", questionIdx);
    if (answerObj?.optionLabel) {
      console.log("Quick Answer found:", answerObj.optionLabel, ts());

      return answerObj;
    }
  } catch (err) {
    console.log("Error in getQuickAnswer", err);
    return false;
  }
}

// put sniffed question data in clean AI-friendly json format
function structureSniffedQuestionData(rawData) {
  // const promptReadyData = rawData.map((q) => {
  //   const question = {
  //     questionNumber: q.questionNumber,
  //     question: q.questionText,
  //   };

  //   q.options.forEach((option, idx) => {
  //     question["option" + LETTERS[idx]] = option;
  //   });

  //   return question;
  // });

  console.log("rawData", rawData);

  const promptReadyData = {
    questionNumber: rawData.questionNumber,
    question: rawData.questionText,
  };

  rawData.options.forEach((option, idx) => {
    promptReadyData["option" + LETTERS[idx]] = option;
  });

  return promptReadyData;
}

// get bulk answers
async function getBulkAnswers(cleanQuestionData) {
  const url = LLM_PROVIDER_BULK === "GEMINI" ? GEMINI_API_URL : GROQ_API_URL;

  // let time = Date.now();
  // let questionNumber = 1;
  // for (let question of cleanQuestionData) {
  //   const requestBody = getRequestBody(
  //     () => singleQuestionPrompt(JSON.stringify(question)),
  //     LLM_PROVIDER_BULK,
  //   );
  //   const requestHeaders = getRequestHeaders(LLM_PROVIDER_BULK);

  //   const singleTime = Date.now();
  //   try {
  //     const response = await fetch(url, {
  //       method: "POST",
  //       headers: requestHeaders,
  //       body: JSON.stringify(requestBody),
  //     });

  //     if (!response.ok) {
  //       throw new Error("Bad bulk res: " + response.status);
  //     }

  //     const data = await response.json();
  //     const answerObj = parseResponse(data, LLM_PROVIDER_BULK);

  //     console.log(
  //       "Single question took " + (Date.now() - singleTime) / 1000 + "s",
  //     );

  //     if (answerObj.optionLabel && answerObj.optionText) {
  //       answerObj.questionNumber = questionNumber;
  //       answersData.push(answerObj);

  //       console.log("answers data updated", answersData);

  //       questionNumber++;

  //       await new Promise((resolve, reject) =>
  //         setTimeout(() => resolve(), BULK_ANSWERS_DELAY),
  //       );
  //     } else {
  //       throw new Error("malformed LLM response");
  //     }
  //   } catch (err) {
  //     console.log("Error in bulk req", err);
  //     // throw err;
  //   }
  // }
  // console.log("Bulk answers completed in " + (Date.now() - time) / 1000 + "s");

  const requestBody = getRequestBody(
    () => singleQuestionPrompt(JSON.stringify(cleanQuestionData)),
    LLM_PROVIDER_BULK,
  );
  const requestHeaders = getRequestHeaders(LLM_PROVIDER_BULK);

  const singleTime = Date.now();
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: requestHeaders,
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error("Bad bulk res: " + response.status);
    }

    const data = await response.json();
    const answerObj = parseResponse(data, LLM_PROVIDER_BULK);

    console.log(
      "Single bulk question took " + (Date.now() - singleTime) / 1000 + "s",
      ts(),
    );

    if (answerObj.optionLabel && answerObj.optionText) {
      answerObj.questionNumber = answersData.length + 1;
      // answerObj.questionNumber = answeredCount + 1;
      answersData.push(answerObj);

      console.log("answers data updated", answersData, ts());
    } else {
      throw new Error("malformed LLM response");
    }
  } catch (err) {
    console.log("Error in bulk req", err);
    // throw err;
  }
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

  const url = LLM_PROVIDER_SINGLE === "GEMINI" ? GEMINI_API_URL : GROQ_API_URL;
  const requestBody = getRequestBody(
    () => singleQuestionPrompt(JSON.stringify(simpleQuestionObj)),
    LLM_PROVIDER_SINGLE,
  );
  const requestHeaders = getRequestHeaders(LLM_PROVIDER_SINGLE);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: requestHeaders,
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error("Bad res: " + response.status);
    }

    const data = await response.json();
    const answerObj = parseResponse(data, LLM_PROVIDER_SINGLE);

    return answerObj;
  } catch (err) {
    console.log("Error.", err);
    throw err;
  }
}

function getRequestBody(promptFn, model) {
  const llmResponseSchema = {
    type: "object",
    properties: {
      optionLabel: { type: "string" },
      optionText: { type: "string" },
      certainty: { type: "string" },
    },
    required: ["optionLabel", "optionText", "certainty"],
    // additionalProperties: false,
  };

  // const promptStr = prompt(JSON.stringify(simpleQuestionObj));
  const promptStr = promptFn();

  let body;
  if (model === "GEMINI") {
    body = {
      contents: [
        {
          parts: [
            {
              text: promptStr,
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: llmResponseSchema,
        temperature: 0.0,
        thinkingConfig: {
          thinkingLevel: "LOW",
        },
      },
      // systemInstruction: {
      //   parts: [{ text: constraints }],
      // },
    };
  } else if (model === "GROQ") {
    llmResponseSchema.additionalProperties = false;

    body = {
      model: GROQ_MODEL,
      temperature: 0,
      // max_tokens: 500,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "question_response",
          strict: true,
          schema: llmResponseSchema,
        },
      },
      messages: [
        // { role: "system", content: constraints },
        { role: "user", content: promptStr },
      ],
    };
  }

  return body;
}

function getRequestHeaders(model) {
  let headers;

  if (model === "GEMINI") {
    headers = {
      "x-goog-api-key": GEMINI_API_KEY,
      "Content-Type": "application/json",
    };
  } else if (model === "GROQ") {
    headers = {
      Authorization: `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json",
    };
  }
  return headers;
}

function parseResponse(data, model) {
  if (model === "GEMINI") {
    return JSON.parse(data.candidates[0].content.parts[0].text);
  } else if (model === "GROQ") {
    return JSON.parse(data.choices[0].message.content);
  }
}

// select correct option in DOM
function selectAnswer(questionObj, answerObj, delay = DEFAULT_CLICK_DELAY) {
  const label = answerObj.optionLabel.toUpperCase();
  const optionElement = questionObj["option" + label].element;

  const start = Date.now();
  const clicksIntervalId = setInterval(() => {
    if (Date.now() - start < REPEATED_CLICKS_PERIOD) {
      // optionElement.click();
      // optionElement.focus();

      // console.log("(un)Delayed Click!");

      setTimeout(() => {
        optionElement.click();
        optionElement.focus();

        console.log("Delayed Click!", (Date.now() - start) / 1000 + "s", ts());
      }, delay);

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
    ts(),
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
