import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlayCircle, Award, Target, BookOpen, AlertCircle, TrendingUp, TrendingDown, RefreshCw, ChevronRight, CheckCircle2, Play, BookText } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip } from 'recharts';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function App() {
  const [currentView, setCurrentView] = useState('home'); // home, quiz, results, dashboard
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState(null);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/questions`);
      setQuestions(res.data);
    } catch (err) {
      console.error("Error fetching questions:", err);
    }
  };

  const submitQuiz = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/submit-quiz`, {
        user_id: "student_123",
        quiz_id: "math_quiz_1",
        answers
      });
      setResultData(res.data);
      setCurrentView('results');
    } catch (err) {
      console.error("Error submitting quiz:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = () => {
    setCurrentQuestionIndex(0);
    setAnswers({});
    setCurrentView('quiz');
  };

  const handleAnswerSelection = (answer) => {
    const questionId = questions[currentQuestionIndex].id;
    setAnswers({ ...answers, [questionId]: answer });
    
    if (currentQuestionIndex < questions.length - 1) {
      setTimeout(() => setCurrentQuestionIndex(prev => prev + 1), 300);
    }
  };

  // --- Views ---

  if (currentView === 'home') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white max-w-lg w-full rounded-3xl shadow-xl overflow-hidden"
        >
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-10 text-center text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            <motion.div
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}
              className="bg-white/20 p-4 rounded-full inline-block backdrop-blur-md mb-4"
            >
              <Target size={48} className="text-blue-100" />
            </motion.div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-2">AI Study Gap Analyzer</h1>
            <p className="text-blue-100 font-medium">Pinpoint your weaknesses. Master your subjects.</p>
          </div>
          <div className="p-8 space-y-6 text-center">
            <p className="text-slate-600 text-lg">
              Take a short AI-powered diagnostic quiz to identify your strong areas and find out exactly what you need to study next.
            </p>
            <motion.button 
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={handleStartQuiz}
              disabled={questions.length === 0}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 text-lg hover:from-blue-500 hover:to-indigo-500 transition-all disabled:opacity-50"
            >
              <PlayCircle />
              {questions.length === 0 ? "Loading Quiz..." : "Start Diagnostic Quiz"}
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (currentView === 'quiz') {
    const question = questions[currentQuestionIndex];
    if (!question) return null;
    const isLast = currentQuestionIndex === questions.length - 1;
    const progress = ((currentQuestionIndex) / questions.length) * 100;

    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex flex-col items-center">
        <div className="max-w-2xl w-full">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-slate-500 font-semibold tracking-wider uppercase text-sm">Diagnostic Mode</h2>
            <div className="text-blue-600 font-bold bg-blue-100 px-4 py-1 rounded-full text-sm">
              Question {currentQuestionIndex + 1} of {questions.length}
            </div>
          </div>
          
          <div className="w-full bg-slate-200 h-2 rounded-full mb-8 overflow-hidden">
            <motion.div 
              className="bg-blue-600 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            ></motion.div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={currentQuestionIndex}
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-3xl shadow-xl p-6 md:p-10 mb-8"
            >
              <div className="inline-block bg-slate-100 text-slate-600 px-3 py-1 rounded-md text-xs font-bold mb-4 uppercase tracking-wider">
                {question.topic}
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-8 leading-relaxed">
                {question.question}
              </h3>

              <div className="space-y-3">
                {question.options.map((opt, i) => {
                  const isSelected = answers[question.id] === opt;
                  return (
                    <motion.button
                      key={i}
                      whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                      onClick={() => handleAnswerSelection(opt)}
                      className={`w-full text-left p-5 rounded-xl border-2 transition-all font-medium text-lg flex justify-between items-center ${
                        isSelected 
                        ? 'border-blue-500 bg-blue-50/50 text-blue-700 shadow-md shadow-blue-100' 
                        : 'border-slate-100 hover:border-blue-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span>{opt}</span>
                      {isSelected && <CheckCircle2 className="text-blue-500" size={20} />}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-between items-center">
            {currentQuestionIndex > 0 ? (
               <button 
                 onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                 className="text-slate-500 font-medium hover:text-slate-800 transition-colors px-4 py-2"
               >
                 Go Back
               </button>
            ) : <div></div>}

            {isLast && Object.keys(answers).length === questions.length ? (
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={submitQuiz}
                disabled={loading}
                className="bg-green-500 text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg shadow-green-200 flex items-center gap-2 hover:bg-green-600 disabled:opacity-50"
              >
                {loading ? <RefreshCw className="animate-spin" /> : "Submit Quiz"}
                {!loading && <Award size={20} />}
              </motion.button>
            ) : (
               <div className="text-slate-400 text-sm">Select an answer to continue</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'results') {
    if (!resultData) return null;
    
    const { score, total_questions, accuracy_percentage, strong_topics, weak_topics, topic_performance, recommended_practice, explanations } = resultData;
    
    const chartData = Object.keys(topic_performance).map(topic => ({
      name: topic,
      accuracy: topic_performance[topic]
    }));

    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4 md:px-8">
        <div className="max-w-5xl mx-auto">
          
          <div className="flex justify-between items-center mb-8 gap-4">
             <div>
               <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Your Analysis Dashboard</h1>
               <p className="text-slate-500 mt-1">Personalized study plan mapped to your capabilities</p>
             </div>
             <motion.button 
               whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
               onClick={() => setCurrentView('home')}
               className="bg-white border text-slate-600 border-slate-200 px-6 py-2 rounded-lg font-medium shadow-sm hover:bg-slate-50 transition-colors"
             >
               Start Over
             </motion.button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="bg-blue-100 text-blue-600 p-4 rounded-2xl flex-shrink-0">
                <Target size={32} />
              </div>
              <div>
                <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1">Total Score</p>
                <div className="text-3xl font-bold text-slate-800">{score} <span className="text-lg text-slate-400 font-medium">/ {total_questions}</span></div>
              </div>
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="bg-indigo-100 text-indigo-600 p-4 rounded-2xl flex-shrink-0">
                <TrendingUp size={32} className={accuracy_percentage >= 60 ? "text-green-500" : "text-amber-500"} />
              </div>
              <div>
                <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1">Accuracy</p>
                <div className="text-3xl font-bold text-slate-800">{accuracy_percentage}%</div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="bg-red-100 text-red-500 p-4 rounded-2xl flex-shrink-0">
                <AlertCircle size={32} />
              </div>
              <div>
                <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1">Concept Gaps</p>
                <div className="text-3xl font-bold text-slate-800">{weak_topics.length} Areas</div>
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <TrendingUp className="text-blue-500" /> Topic Performance Profile
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{fill: '#64748b', fontSize: 12}} />
                    <YAxis tick={{fill: '#64748b', fontSize: 12}} />
                    <RechartsTooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                    <Bar dataKey="accuracy" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.accuracy >= 60 ? '#10b981' : '#ef4444'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} className="space-y-6">
               <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                 <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Award className="text-green-500" /> Strong Topics
                 </h3>
                 {strong_topics.length > 0 ? (
                   <div className="flex flex-wrap gap-2">
                     {strong_topics.map(topic => (
                       <span key={topic} className="px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-semibold border border-green-100">
                         {topic} ({topic_performance[topic]}%)
                       </span>
                     ))}
                   </div>
                 ) : (
                   <p className="text-slate-500 italic">Needs improvement across the board.</p>
                 )}
               </div>

               <div className="bg-white p-6 rounded-3xl shadow-sm border border-red-100 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -z-10"></div>
                 <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <TrendingDown className="text-red-500" /> Needs Attention
                 </h3>
                 {weak_topics.length > 0 ? (
                   <div className="flex flex-wrap gap-2">
                     {weak_topics.map(topic => (
                       <span key={topic} className="px-4 py-2 bg-red-50 text-red-700 rounded-full text-sm font-semibold border border-red-100">
                         {topic} ({topic_performance[topic]}%)
                       </span>
                     ))}
                   </div>
                 ) : (
                   <p className="text-slate-500 italic">No weak topics! Outstanding work.</p>
                 )}
               </div>
            </motion.div>
          </div>

          {weak_topics.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mb-12">
               <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                  <PlayCircle className="text-blue-600" size={30} /> 
                  <span>Smart AI Recommendations</span>
               </h2>
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 {weak_topics.map(topic => {
                   const recs = recommended_practice[topic];
                   if (!recs) return null;
                   return (
                     <div key={topic} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                          <h4 className="font-bold text-slate-800 text-lg">{topic}</h4>
                          <span className="text-xs font-bold text-red-500 bg-red-50 px-3 py-1 rounded-full">{topic_performance[topic]}% Accuracy</span>
                        </div>
                        <div className="p-6 space-y-5">
                           
                           <div>
                             <h5 className="flex items-center gap-2 text-sm font-bold text-slate-600 uppercase tracking-wider mb-3">
                               <BookText size={16} /> Quick Note
                             </h5>
                             <p className="text-slate-600 text-sm bg-blue-50/50 p-4 rounded-xl border border-blue-50">{recs.notes}</p>
                           </div>

                           <div>
                             <h5 className="flex items-center gap-2 text-sm font-bold text-slate-600 uppercase tracking-wider mb-3">
                               <Play size={16} /> Concept Videos
                             </h5>
                             <div className="space-y-2">
                               {recs.videos.map((vid, i) => (
                                 <a key={i} href={vid.url} target="_blank" rel="noopener noreferrer" className="block text-sm text-blue-600 hover:bg-blue-50 p-3 rounded-lg border border-transparent hover:border-blue-100 transition-colors flex justify-between items-center group">
                                   <span className="font-medium">{vid.title}</span>
                                   <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                 </a>
                               ))}
                             </div>
                           </div>

                           <div>
                             <h5 className="flex items-center gap-2 text-sm font-bold text-slate-600 uppercase tracking-wider mb-3">
                               <Target size={16} /> Practice Challenge
                             </h5>
                             <p className="text-slate-600 text-sm">{recs.practice}</p>
                           </div>

                        </div>
                     </div>
                   );
                 })}
               </div>
            </motion.div>
          )}

          {explanations.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
               <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                  <BookOpen className="text-purple-600" size={30} /> 
                  <span>AI Explanations for Mistakes</span>
               </h2>
               <div className="space-y-4">
                 {explanations.map((exp, i) => (
                   <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                      <p className="font-bold text-slate-800 mb-3">{exp.question}</p>
                      <div className="flex flex-col sm:flex-row gap-4 mb-4">
                        <div className="px-4 py-2 bg-red-50 text-red-700 rounded-lg text-sm flex-1 border border-red-100">
                          <span className="font-semibold block text-xs uppercase opacity-70 mb-1">Your Answer:</span>
                          {exp.providedAnswer}
                        </div>
                        <div className="px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm flex-1 border border-green-100">
                          <span className="font-semibold block text-xs uppercase opacity-70 mb-1">Correct Answer:</span>
                          {exp.correctAnswer}
                        </div>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-xl relative border border-purple-100">
                        <span className="font-bold text-purple-700 text-xs uppercase block mb-1">AI Explanation:</span>
                        <p className="text-slate-700 text-sm">{exp.explanation}</p>
                      </div>
                   </div>
                 ))}
               </div>
            </motion.div>
          )}

        </div>
      </div>
    );
  }

  return null;
}
