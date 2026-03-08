const express = require('express');
const cors = require('cors');
// const admin = require('firebase-admin');

// 1. Initialize Firebase Admin SDK (Commented out mapping to allow local run)
// admin.initializeApp({
//   credential: admin.credential.cert(require('./firebase-service-account.json'))
// });
// const db = admin.firestore();

const app = express();
app.use(cors());
app.use(express.json());

// In-Memory Database for working MVP (Can be easily swapped to Firestore)
const questions = [
  {
    id: "q1",
    question: "A fair coin is tossed 3 times. What is the probability of getting exactly 2 heads?",
    options: ["3/8", "1/2", "1/4", "1/8"],
    correct_answer: "3/8",
    topic: "Probability",
    explanation: "There are 3 ways to get 2 heads (HHT, HTH, THH) out of 8 possible outcomes (2^3). So, 3/8."
  },
  {
    id: "q2",
    question: "How many ways can 4 people be seated in a row?",
    options: ["12", "16", "24", "4"],
    correct_answer: "24",
    topic: "Permutations",
    explanation: "4 people can be seated in 4! (4 factorial) ways. 4 * 3 * 2 * 1 = 24."
  },
  {
    id: "q3",
    question: "A bag contains 3 red balls and 5 black balls. A ball is drawn at random. What is the probability that the ball drawn is red?",
    options: ["3/8", "5/8", "1/3", "1/5"],
    correct_answer: "3/8",
    topic: "Probability",
    explanation: "Total balls = 3 + 5 = 8. Red balls = 3. Probability P(Red) = Number of Red / Total = 3/8."
  },
  {
    id: "q4",
    question: "Given P(A) = 0.5, P(B) = 0.3, and P(A ∩ B) = 0.1. What is P(A|B)?",
    options: ["1/3", "1/5", "1/2", "3/5"],
    correct_answer: "1/3",
    topic: "Conditional Probability",
    explanation: "P(A|B) = P(A ∩ B) / P(B) = 0.1 / 0.3 = 1/3."
  },
  {
    id: "q5",
    question: "In how many ways can a committee of 3 be chosen from 5 people?",
    options: ["10", "15", "60", "20"],
    correct_answer: "10",
    topic: "Combinations",
    explanation: "Choosing 3 from 5 is a combination problem (order doesn't matter). 5C3 = 5! / (3!(5-3)!) = 10."
  },
  {
    id: "q6",
    question: "A test disease is 99% accurate. 1% of the population has the disease. If you test positive, what is the probability you actually have it?",
    options: ["99%", "50%", "1%", "90%"],
    correct_answer: "50%",
    topic: "Bayes Theorem",
    explanation: "Using Bayes' Theorem: P(Disease|Positive) = (P(Pos|Dis) * P(Dis)) / P(Positive). (0.99 * 0.01) / ((0.99 * 0.01) + (0.01 * 0.99)) = 0.5 = 50%."
  }
];

// Mock recommendations database
const recommendationsDB = {
  "Probability": {
    videos: [
      { title: "Probability Explained in 10 Minutes", url: "https://www.youtube.com/watch?v=KzfWUEJjG18" },
      { title: "Intro to Probability", url: "https://www.youtube.com/watch?v=SkidyDQuupA" }
    ],
    notes: "Review basic counting principles and sample spaces. The probability of an event E is P(E) = n(E)/n(S).",
    practice: "Practice problems involving dice, coins, and drawing cards from a deck."
  },
  "Permutations": {
    videos: [
      { title: "Permutations vs Combinations", url: "https://www.youtube.com/watch?v=XqQQ6ALXWWg" },
      { title: "Permutations Made Easy", url: "https://www.youtube.com/watch?v=bFxVsKIfz_M" }
    ],
    notes: "Permutation formula: nPr = n! / (n-r)!. Order matters here. Think of arranging n objects in r slots.",
    practice: "Solve problems dealing with arrangements, passwords, and seating charts."
  },
  "Combinations": {
    videos: [
      { title: "Combinations - MathIsFun", url: "https://www.youtube.com/watch?v=Yp6S3C59P2M" }
    ],
    notes: "Combination formula: nCr = n! / (r!(n-r)!). Order does not matter. Used for selecting groups or committees.",
    practice: "Solve committee selection and card drawing hand scenarios."
  },
  "Conditional Probability": {
    videos: [
      { title: "Conditional Probability Basics", url: "https://www.youtube.com/watch?v=ibINrxJLvlM" },
      { title: "Tree Diagrams", url: "https://www.youtube.com/watch?v=vIfpELz2Wqg" }
    ],
    notes: "Formula: P(A|B) = P(A ∩ B) / P(B). Represents the probability of A given that B has already occurred.",
    practice: "Practice tree diagrams and contingency tables."
  },
  "Bayes Theorem": {
    videos: [
      { title: "Bayes Theorem in 5 Minutes", url: "https://www.youtube.com/watch?v=HZGCoVF3YvM" },
      { title: "The Bayesian Trap", url: "https://www.youtube.com/watch?v=R13BD8qKeTg" }
    ],
    notes: "Used for reversing conditional probabilities: P(A|B) = [P(B|A) * P(A)] / P(B).",
    practice: "Practice medical testing and false positive paradox problems."
  }
};

let studentResults = [];

// API: Get all questions
app.get('/api/questions', (req, res) => {
  // Strip correct answer & explanation so students can't cheat
  const sanitizedQuestions = questions.map(q => ({
    id: q.id,
    question: q.question,
    options: q.options,
    topic: q.topic
  }));
  res.json(sanitizedQuestions);
});

// API: Submit Quiz
app.post('/api/submit-quiz', (req, res) => {
  const { user_id, quiz_id, answers } = req.body;
  // answers format: { "q1": "3/8", "q2": "12" ... }

  let score = 0;
  const topicStats = {}; // e.g., { "Probability": { total: 2, correct: 1 } }
  const explanations = [];

  // Evaluate each question
  questions.forEach(q => {
    const studentAnswer = answers[q.id];
    const isCorrect = studentAnswer === q.correct_answer;
    
    if (isCorrect) score++;
    else if (studentAnswer) {
      // Send back explanation for incorrect answers
      explanations.push({
        questionId: q.id,
        question: q.question,
        providedAnswer: studentAnswer,
        correctAnswer: q.correct_answer,
        explanation: q.explanation
      });
    }

    if (!topicStats[q.topic]) {
      topicStats[q.topic] = { total: 0, correct: 0 };
    }
    topicStats[q.topic].total++;
    if (isCorrect) topicStats[q.topic].correct++;
  });

  const accuracy_percentage = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  
  const strong_topics = [];
  const weak_topics = [];

  // Determine strong/weak topics and calculate accuracy per topic
  const topic_performance = {};
  for (const topic in topicStats) {
    const stats = topicStats[topic];
    const accuracy = (stats.correct / stats.total) * 100;
    
    topic_performance[topic] = Math.round(accuracy);
    
    if (accuracy < 60) {
      weak_topics.push(topic);
    } else {
      strong_topics.push(topic);
    }
  }

  // Generate recommendations
  const recommended_practice = {};
  weak_topics.forEach(topic => {
    if (recommendationsDB[topic]) {
      recommended_practice[topic] = recommendationsDB[topic];
    }
  });

  const result = {
    result_id: Date.now().toString(),
    user_id: user_id || "guest",
    quiz_id: quiz_id || "default_quiz",
    score,
    total_questions: questions.length,
    accuracy_percentage,
    topic_performance,
    strong_topics,
    weak_topics,
    recommended_practice,
    explanations
  };

  // Mock saving to memory
  studentResults.push(result);

  res.json(result);
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend server strictly running on http://localhost:${PORT}`);
});
