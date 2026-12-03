import React, { useState, useEffect } from 'react';
import { Award, CheckCircle2, XCircle, RotateCcw, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';
import { getSafetyQuiz } from '../services/api';

export default function ScamQuiz({ onBackToScanners }) {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSafetyQuiz()
      .then((data) => {
        setQuestions(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleSelect = (idx) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    if (idx === questions[currentIndex].correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsCompleted(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsCompleted(false);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
        Loading Cyber Safety Quiz...
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
        Quiz questions unavailable right now.
      </div>
    );
  }

  if (isCompleted) {
    const isPassing = score >= 4;
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-lg max-w-2xl mx-auto">
        <div className="inline-flex p-4 rounded-3xl bg-blue-50 text-blue-600 mb-4">
          <Award className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 mb-2">Quiz Completed!</h2>
        <p className="text-slate-500 text-sm mb-6">
          You scored <strong className="text-slate-900 text-lg">{score}</strong> out of <strong className="text-slate-900 text-lg">{questions.length}</strong>
        </p>

        {isPassing ? (
          <div className="p-6 bg-emerald-50 border-2 border-emerald-200 rounded-2xl mb-8 text-left">
            <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-base mb-1">
              <ShieldCheck className="w-6 h-6 text-emerald-600" />
              <span>Certified Cyber Aware Citizen! 🛡️</span>
            </div>
            <p className="text-xs text-emerald-700 leading-relaxed">
              Congratulations! You have demonstrated strong awareness of modern Indian cyber frauds, including QR quishing, fake electricity disconnection notices, and extortion scams. Share this knowledge with friends and elders!
            </p>
          </div>
        ) : (
          <div className="p-6 bg-amber-50 border-2 border-amber-200 rounded-2xl mb-8 text-left">
            <div className="flex items-center gap-2 text-amber-800 font-extrabold text-base mb-1">
              <HelpCircle className="w-6 h-6 text-amber-600" />
              <span>Stay Vigilant & Brush Up!</span>
            </div>
            <p className="text-xs text-amber-700 leading-relaxed">
              Review the Scam Awareness Hub to learn more about the golden rules of UPI safety (never enter PIN to receive money) and official helpline reporting.
            </p>
          </div>
        )}

        <div className="flex items-center justify-center gap-4">
          <button
            onClick={handleRestart}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Quiz</span>
          </button>
          <button
            onClick={onBackToScanners}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition shadow-sm"
          >
            Back to Scanners
          </button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-md max-w-3xl mx-auto">
      {/* Progress header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div>
          <span className="text-xs uppercase font-extrabold text-blue-600 tracking-wider">
            Citizen Scam Defense Quiz
          </span>
          <h3 className="text-sm font-semibold text-slate-500">
            Question {currentIndex + 1} of {questions.length}
          </h3>
        </div>
        <div className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
          Current Score: {score}
        </div>
      </div>

      {/* Question Prompt */}
      <h4 className="text-lg sm:text-xl font-bold text-slate-900 mb-6 leading-snug">
        {currentQ.question}
      </h4>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {currentQ.options.map((option, idx) => {
          let btnStyle = 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200';
          let Icon = null;

          if (isAnswered) {
            if (idx === currentQ.correctIndex) {
              btnStyle = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold ring-2 ring-emerald-400/20';
              Icon = CheckCircle2;
            } else if (idx === selectedOption) {
              btnStyle = 'bg-rose-50 border-rose-400 text-rose-950 font-semibold';
              Icon = XCircle;
            } else {
              btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
            }
          }

          return (
            <button
              key={idx}
              disabled={isAnswered}
              onClick={() => handleSelect(idx)}
              className={`w-full text-left p-4 rounded-xl border text-sm transition flex items-center justify-between gap-3 ${btnStyle}`}
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-white border border-slate-300 text-xs font-bold flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{option}</span>
              </div>
              {Icon && <Icon className="w-5 h-5 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Explanation Box */}
      {isAnswered && (
        <div className="p-4 bg-blue-50/80 border border-blue-200 rounded-xl mb-6 text-xs text-blue-900 leading-relaxed">
          <strong className="block font-bold mb-1">Explanation:</strong>
          {currentQ.explanation}
        </div>
      )}

      {/* Next Button */}
      {isAnswered && (
        <div className="flex justify-end">
          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold rounded-xl transition shadow-sm"
          >
            <span>{currentIndex < questions.length - 1 ? 'Next Question' : 'View Results'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

