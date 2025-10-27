import React, { useState } from "react";
import Button from "./Button";
import Card from "./Card";
import { CheckCircle, XCircle } from "lucide-react";

function QuizCard({ quiz, index, isCompleted, onMarkComplete }) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleOptionClick = (option) => {
    if (showResult || isCompleted) return; // Prevent double click

    setSelectedOption(option);
    const correct = option === quiz.answer;
    setIsCorrect(correct);
    setShowResult(true);

    // Auto mark as complete after delay
    setTimeout(() => {
      if (correct && onMarkComplete) onMarkComplete();
    }, 1000);
  };

  return (
    <Card
      className={`p-6 transition-all duration-300 ${
        isCompleted
          ? "bg-gradient-to-r from-green-50 to-emerald-50 border-green-200"
          : "bg-white/80 hover:shadow-lg"
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-800">
          Q{index + 1}. {quiz.question}
        </h4>
        {isCompleted && (
          <CheckCircle className="text-green-600" size={22} />
        )}
      </div>

      <div className="space-y-3">
        {quiz.options &&
          quiz.options.map((option, i) => (
            <button
              key={i}
              onClick={() => handleOptionClick(option)}
              disabled={showResult || isCompleted}
              className={`w-full text-left px-4 py-3 rounded-lg border transition-all duration-300 ${
                selectedOption === option
                  ? showResult
                    ? option === quiz.answer
                      ? "bg-green-100 border-green-400 text-green-700"
                      : "bg-red-100 border-red-400 text-red-700"
                    : "bg-blue-100 border-blue-300"
                  : "bg-white border-gray-200 hover:bg-blue-50"
              }`}
            >
              {option}
            </button>
          ))}
      </div>

      {showResult && (
        <div className="mt-4 flex items-center gap-2 text-sm font-medium">
          {isCorrect ? (
            <>
              <CheckCircle className="text-green-600" size={18} />
              <span className="text-green-700">Correct!</span>
            </>
          ) : (
            <>
              <XCircle className="text-red-600" size={18} />
              <span className="text-red-700">
                Incorrect. Correct answer: <b>{quiz.answer}</b>
              </span>
            </>
          )}
        </div>
      )}
    </Card>
  );
}

export default QuizCard;
