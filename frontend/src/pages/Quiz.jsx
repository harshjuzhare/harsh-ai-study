import { useState } from "react";
import { motion } from "framer-motion";

export default function Quiz() {

  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(5);
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(false);


  /* ===============================
     TEXT → JSON converter
  =============================== */
  const parseQuizText = (text) => {

    const blocks = text.split("Q").filter(Boolean);

    return blocks.map(block => {

      const lines = block.split("\n").filter(Boolean);

      const question = lines[0]
        .replace(/^\d+\.?\s*/, "")
        .trim();

      const options = lines
        .filter(line =>
          line.startsWith("A") ||
          line.startsWith("B") ||
          line.startsWith("C") ||
          line.startsWith("D")
        )
        .map(line => line.substring(2).trim());

      const answerLine = lines.find(line =>
        line.toLowerCase().includes("answer")
      );

      let answer = "";

      if (answerLine) {

        const letter = answerLine.split(":")[1]?.trim();

        if (letter === "A") answer = options[0];
        if (letter === "B") answer = options[1];
        if (letter === "C") answer = options[2];
        if (letter === "D") answer = options[3];
      }

      return {
        question,
        options,
        answer
      };

    });

  };

const generateQuiz = async () => {

  if (!topic) {
    alert("Enter topic");
    return;
  }

  setLoading(true);

  try {

    const res = await fetch(
      "http://localhost:5000/api/quiz",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic,
          count
        }),
      }
    );

    const data = await res.json();

    setQuestions(data.questions);

  } catch (error) {

    console.log(error);
    alert("Server Error");

  }

  setLoading(false);

};



  /* ===============================
     Answer click
  =============================== */
  const handleAnswer = (option) => {

    if (selected) return;

    setSelected(option);

    if (option === questions[current].answer) {
      setScore(score + 1);
    }

  };


  /* ===============================
     Next question
  =============================== */
  const nextQuestion = () => {

    setSelected(null);

    if (current + 1 < questions.length) {

      setCurrent(current + 1);

    } else {

      setFinished(true);

    }

  };


  return (

    <div className="min-h-screen bg-gradient-to-br from-indigo-200 via-purple-200 to-pink-200 p-8">

      {/* TITLE */}
      <motion.h1
        className="text-4xl font-bold text-center mb-8"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        AI Quiz Generator 🤖
      </motion.h1>


      {/* INPUT */}
      <div className="bg-white/60 backdrop-blur-xl p-6 rounded-2xl shadow-xl max-w-3xl mx-auto mb-8">

        <div className="flex gap-4">

          <input
            value={topic}
            onChange={(e) =>
              setTopic(e.target.value)
            }
            placeholder="Enter topic (Java, DBMS, AI)"
            className="flex-1 p-3 rounded-lg border"
          />

          <select
            value={count}
            onChange={(e) =>
              setCount(Number(e.target.value))
            }
            className="p-3 rounded-lg border"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
          </select>


          <button
            onClick={generateQuiz}
            className="bg-indigo-600 text-white px-6 rounded-lg hover:bg-indigo-700"
          >
            {loading
              ? "Generating..."
              : "Generate"}
          </button>

        </div>

      </div>


      {/* PROGRESS */}
      {questions.length > 0 && !finished && (

        <div className="max-w-3xl mx-auto mb-4">

          <div className="flex justify-between mb-1">

            <span>
              Question {current + 1} / {questions.length}
            </span>

            <span>
              Score: {score}
            </span>

          </div>

          <div className="w-full bg-gray-300 rounded-full h-3">

            <div
              className="bg-indigo-600 h-3 rounded-full"
              style={{
                width:
                  `${((current + 1)
                    / questions.length)
                  * 100}%`
              }}
            />

          </div>

        </div>

      )}


      {/* QUESTION CARD */}
      {questions.length > 0 && !finished && (

        <motion.div
          key={current}
          initial={{
            opacity: 0,
            x: 50
          }}
          animate={{
            opacity: 1,
            x: 0
          }}
          className="bg-white/70 backdrop-blur-xl p-6 rounded-2xl shadow-xl max-w-3xl mx-auto"
        >

          <h2 className="text-xl font-semibold mb-6">

            {questions[current].question}

          </h2>


          <div className="grid gap-4">

            {questions[current].options.map(
              (opt, i) => {

                let color = "bg-gray-100";

                if (selected) {

                  if (
                    opt ===
                    questions[current].answer
                  )
                    color =
                      "bg-green-400 text-white";

                  else if (opt === selected)
                    color =
                      "bg-red-400 text-white";
                }

                return (

                  <button
                    key={i}
                    onClick={() =>
                      handleAnswer(opt)
                    }
                    className={`p-3 rounded-lg ${color} hover:scale-105 transition`}
                  >

                    {opt}

                  </button>

                );

              }
            )}

          </div>


          {selected && (

            <button
              onClick={nextQuestion}
              className="mt-6 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
            >

              Next →

            </button>

          )}

        </motion.div>

      )}


      {/* RESULT */}
      {finished && (

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-white p-8 rounded-2xl shadow-xl max-w-xl mx-auto text-center"
        >

          <h2 className="text-3xl font-bold mb-4">
            Quiz Completed 🎉
          </h2>

          <p className="text-xl mb-4">

            Score:
            {score}
            /
            {questions.length}

          </p>

          <button
            onClick={() =>
              setQuestions([])
            }
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg"
          >

            New Quiz

          </button>

        </motion.div>

      )}

    </div>

  );

}