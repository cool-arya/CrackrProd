import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Clock, BookOpen, Flag, AlertCircle, BarChart3, CheckCircle2 } from 'lucide-react';

interface Question {
  id: number;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: string;
  subject: 'Physics' | 'Chemistry' | 'Mathematics';
  explanation?: string;
  formula?: string;
}

interface TestData {
  id: string;
  title: string;
  duration: number;
  totalQuestions: number;
  questions: Question[];
}

interface DailyTestProps {
  isOpen: boolean;
  onClose: () => void;
  testType?: 'daily' | 'full-length';
  splitView?: boolean;
}

const DailyTest: React.FC<DailyTestProps> = ({
  isOpen,
  onClose,
  testType = 'daily',
  splitView = false,
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(0);
  const [testStarted, setTestStarted] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [currentSubject, setCurrentSubject] = useState<'Mathematics' | 'Physics' | 'Chemistry'>('Mathematics');
  const [visitedQuestions, setVisitedQuestions] = useState<Set<number>>(new Set([1]));
  const [showQuestionReview, ] = useState(false);
  const [showDetailedAnalysis, setShowDetailedAnalysis] = useState(false);
  const [reviewQuestionIndex, setReviewQuestionIndex] = useState(0);

  // Mock data with more questions for full-length test
  const mockTestData: TestData = {
    id: 'test_001',
    title: testType === 'daily' ? 'Daily Test' : 'JEE Main Full Length Test',
    duration: testType === 'daily' ? 60 : 180,
    totalQuestions: testType === 'daily' ? 10 : 75,
    questions: Array.from({ length: testType === 'daily' ? 10 : 75 }, (_, i) => ({
      id: i + 1,
      question: i === 24 ? 
        "If in the expansion of (1 + x)^p (1 - x)^q, the coefficients of x and x^2 are 1 and -2, respectively, then p^2 + q^2 is equal to" :
        `Sample question ${i + 1} for ${['Mathematics', 'Physics', 'Chemistry'][i % 3]}. This is a representative question to demonstrate the interface layout.`,
      options: {
        A: i === 24 ? "8" : `Option A for Q${i + 1}`,
        B: i === 24 ? "18" : `Option B for Q${i + 1}`,
        C: i === 24 ? "13" : `Option C for Q${i + 1}`,
        D: i === 24 ? "3" : `Option D for Q${i + 1}`,
      },
      correctAnswer: "C",
      subject: ['Mathematics', 'Physics', 'Chemistry'][i % 3] as 'Mathematics' | 'Physics' | 'Chemistry',
      explanation: "Sample explanation for the question.",
      formula: "Sample formula if applicable",
    }))
  };

  const currentQuestion = mockTestData.questions[currentQuestionIndex];

  // Timer effect
  useEffect(() => {
    if (testStarted && timeLeft > 0 && !testCompleted) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setTestCompleted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [testStarted, timeLeft, testCompleted]);

  // Initialize timer
  useEffect(() => {
    if (isOpen && !testStarted) {
      setTimeLeft(mockTestData.duration * 60);
      setTestStarted(true);
    }
  }, [isOpen, testStarted, mockTestData.duration]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFinalSubmit = () => {
    setTestCompleted(true);
    setShowSubmitConfirm(false);
  };

  const handleAnswerSelect = (option: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: option,
    }));
  };

  const handleClearResponse = () => {
    setSelectedAnswers((prev) => {
      const newAnswers = { ...prev };
      delete newAnswers[currentQuestion.id];
      return newAnswers;
    });
  };

  const handleMarkForReview = () => {
    setMarkedForReview((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(currentQuestion.id)) {
        newSet.delete(currentQuestion.id);
      } else {
        newSet.add(currentQuestion.id);
      }
      return newSet;
    });
  };

  const handleQuestionNavigation = (questionId: number) => {
    setCurrentQuestionIndex(questionId - 1);
    setVisitedQuestions(prev => new Set([...prev, questionId]));
  };

  const handleNext = () => {
    if (currentQuestionIndex < mockTestData.questions.length - 1) {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);
      setVisitedQuestions(prev => new Set([...prev, nextIndex + 1]));
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleNextReviewQuestion = () => {
    if (reviewQuestionIndex < mockTestData.questions.length - 1) {
      setReviewQuestionIndex((prev) => prev + 1);
    } else {
      setShowDetailedAnalysis(true);
    }
  };

  const handlePrevReviewQuestion = () => {
    if (reviewQuestionIndex > 0) {
      setReviewQuestionIndex((prev) => prev - 1);
    }
  };

  const getSubjectColor = (subject: string) => {
    switch (subject) {
      case 'Physics':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Chemistry':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Mathematics':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getQuestionStatus = (questionId: number) => {
    const isAnswered = !!selectedAnswers[questionId];
    const isVisited = visitedQuestions.has(questionId);
    const isMarked = markedForReview.has(questionId);
    
    if (isAnswered && isMarked) return 'answered-marked';
    if (isAnswered) return 'answered';
    if (isMarked) return 'marked';
    if (isVisited) return 'visited';
    return 'not-visited';
  };

  const getQuestionStatusStyle = (questionId: number) => {
    const status = getQuestionStatus(questionId);
    switch (status) {
      case 'answered':
        return 'bg-black text-white border border-gray-600';
      case 'answered-marked':
        return 'bg-black text-white border border-yellow-400';
      case 'marked':
        return 'bg-red-600 text-white';
      case 'visited':
        return 'bg-red-600 text-white';
      case 'not-visited':
      default:
        return 'bg-gray-600 text-white hover:bg-gray-500';
    }
  };

  // const getSubjectQuestions = (subject: string) => {
  //   return mockTestData.questions.filter(q => q.subject === subject);
  // };

  const calculateStats = () => {
    const total = mockTestData.totalQuestions;
    const answered = Object.keys(selectedAnswers).length;
    const notAnswered = visitedQuestions.size - answered;
    const skipped = total - visitedQuestions.size;
    return { total, answered, notAnswered, skipped };
  };

  if (!isOpen) return null;

  const currentReviewQuestion = showQuestionReview ? mockTestData.questions[reviewQuestionIndex] : null;
  const isCurrentAnswerCorrect = currentReviewQuestion ? selectedAnswers[currentReviewQuestion.id] === currentReviewQuestion.correctAnswer : false;
  const isCurrentAnswered = currentReviewQuestion ? !!selectedAnswers[currentReviewQuestion.id] : false;

  if (testCompleted) {
    return (
      <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4">
        <div className="bg-gray-900 rounded-lg border border-gray-600 w-full max-w-2xl">
          <div className="p-6">
            <h2 className="text-xl text-white mb-4">Test Completed!</h2>
            <p className="text-gray-300">Your responses have been saved successfully.</p>
            <button
              onClick={onClose}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stats = calculateStats();

  // Full-length test: full screen layout
  if (testType === 'full-length') {
    return (
      <>
        <div className="fixed inset-0 z-50 bg-black flex">
          <div className="w-full h-full flex flex-col bg-black">
            
            {/* Header with Subject Tabs */}
            <div className="bg-black border-b border-gray-600">
              <div className="flex items-center justify-between p-4">
                <div className="flex space-x-1">
                  {['Mathematics', 'Physics', 'Chemistry'].map((subject) => (
                    <button
                      key={subject}
                      onClick={() => setCurrentSubject(subject as any)}
                      className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                        currentSubject === subject
                          ? 'bg-gray-600 text-white'
                          : 'text-gray-400 hover:text-white hover:bg-gray-700'
                      }`}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 text-red-400">
                    <Clock className="w-4 h-4" />
                    <span className="font-mono text-lg">{formatTime(timeLeft)}</span>
                  </div>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

                      <div className="flex flex-1 overflow-hidden">
              {/* Main Question Area */}
              <div className="flex-1 flex flex-col">
                
                {/* Question Header */}
                <div className=" p-4 border-b border-gray-600" style={{ backgroundColor: '#0F0F0F' }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-white text-lg font-medium">
                        {currentQuestionIndex + 1}. 
                      </span>
                      {markedForReview.has(currentQuestion.id) && (
                        <Flag className="w-4 h-4 text-yellow-400" />
                      )}
                      <span className={`text-xs px-2 py-1 rounded-full border ${getSubjectColor(currentQuestion.subject)}`}>
                        {currentQuestion.subject}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Question Content */}
                <div className="flex-1 p-6 overflow-y-auto">
                  <div className="max-w-3xl">
                    {/* Question */}
                    <div className=" p-6 rounded-lg mb-6" style={{ backgroundColor: '#0F0F0F' }}>
                      <p className="text-white text-base leading-relaxed">
                        {currentQuestion.question}
                      </p>
                    </div>

                    {/* Options */}
                    <div className="space-y-4">
                     {Object.entries(currentQuestion.options).map(([key, value]) => (
  <button
    key={key}
    onClick={() => handleAnswerSelect(key)}
    style={{ backgroundColor: '#0F0F0F' }}
    className={`w-full text-left p-4 rounded-lg border-2 transition-all mb-3 ${
      selectedAnswers[currentQuestion.id] === key
        ? ' text-blue-100'
        : 'border-gray-600 text-gray-300 hover:border-gray-500'
    }`}
  >
    <div className="flex items-center space-x-4">
      <div className={`w-8 h-8 rounded-md flex items-center justify-center text-base font-semibold ${
        selectedAnswers[currentQuestion.id] === key
          ? 'bg-gray-600 text-white'
          : 'bg-gray-700 text-gray-300'
      }`}>
        {key}
      </div>
      <span className="flex-1">{value}</span>
    </div>
  </button>
))}
                    </div>
                  </div>
                </div>

                {/* Bottom Controls */}
                <div className="bg-gray-800 p-4 border-t border-gray-600">
                  <div className="flex items-center justify-between">
                    <div className="flex space-x-3">
                      <button
                        onClick={() => setCurrentQuestionIndex(0)}
                        className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        Skip
                      </button>
                      <button
                        onClick={handleClearResponse}
                        className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        Clear Response
                      </button>
                    </div>
                    
                    <div className="flex space-x-3">
                      <button
                        onClick={handleBack}
                        disabled={currentQuestionIndex === 0}
                        className="flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      
                      <button
                        onClick={handleNext}
                        className="flex items-center space-x-2 px-6 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                      >
                        <span>Save & Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Question Navigation Panel */}
              <div className="w-80  border-l border-gray-600 flex flex-col" style={{ backgroundColor: '#0F0F0F' }}>
                
                {/* Stats Header */}
                <div className="p-4 border-b border-gray-600">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Not Visited</span>
                      <span className="bg-gray-600 text-white px-2 py-1 rounded text-xs">
                        {stats.skipped}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Not Answered</span>
                      <span className="bg-red-600 text-white px-2 py-1 rounded text-xs">
                        {stats.notAnswered}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Answered</span>
                      <span className="bg-black text-white px-2 py-1 rounded text-xs">
                        {stats.answered}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Skipped</span>
                      <span className="bg-black text-white px-2 py-1 rounded text-xs">
                        0
                      </span>
                    </div>
                  </div>
                </div>

                {/* Question Grid */}
                <div className="flex-1 p-4 overflow-y-auto">
                  <div className="grid grid-cols-5 gap-2">
                    {Array.from({ length: mockTestData.totalQuestions }, (_, i) => {
                      const questionId = i + 1;
                      const isCurrentQuestion = currentQuestionIndex === i;
                      
                      return (
                        <button
                          key={questionId}
                          onClick={() => handleQuestionNavigation(questionId)}
                          className={`w-10 h-10 rounded text-sm font-medium transition-colors ${
                            isCurrentQuestion
                              ? 'bg-gray-500 text-black ring-2 ring-gray-300'
                              : getQuestionStatusStyle(questionId)
                          }`}
                        >
                          {questionId}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Submit Button */}
                <div className="p-4 border-t border-gray-600">
                  <button
                    onClick={() => setShowSubmitConfirm(true)}
                    className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    Submit Test
                  </button>
                </div>
              </div>
            </div>
          </div>
          </div>
        </>
      );
    }

  // Daily test: original layout (unchanged)
  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-2 sm:p-4 ${
          splitView ? 'sm:w-[70%] sm:right-0 sm:left-auto' : ''
        }`}
      >
        <div className={`bg-black rounded-lg border border-gray-600 w-full h-full sm:h-[90vh] flex flex-col shadow-lg ${
          splitView ? 'sm:max-w-none' : 'max-w-4xl'
        }`}>
          {/* Show Question Review if in review mode */}
          {testCompleted && showQuestionReview && !showDetailedAnalysis ? (
            <>
              {/* Review Header */}
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-600" style={{ backgroundColor: '#0F0F0F' }}>
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-md">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl text-white">Question Review</h2>
                    <p className="text-gray-300 text-sm">Review each question with correct answers</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="text-white text-sm">
                    {reviewQuestionIndex + 1} of {mockTestData.totalQuestions}
                  </div>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-white p-2 rounded-md hover:bg-gray-700 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Question Review Content */}
              <div className="flex-1 p-3 sm:p-4 lg:p-6 overflow-y-auto">
                <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
                  {/* Question Status Badge */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-white text-lg">Q{reviewQuestionIndex + 1}</span>
                      <span className={`text-xs px-2 py-1 rounded-full border ${getSubjectColor(currentReviewQuestion?.subject || 'Mathematics')}`}>
                        {currentReviewQuestion?.subject}
                      </span>
                      {isCurrentAnswered ? (
                        <span
                          className={`px-3 py-1 rounded-full text-sm flex items-center space-x-1 ${
                            isCurrentAnswerCorrect
                              ? 'bg-green-600/20 text-green-400 border border-green-500/30'
                              : 'bg-red-600/20 text-red-400 border border-red-500/30'
                          }`}
                        >
                          {isCurrentAnswerCorrect ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <X className="w-4 h-4" />
                          )}
                          <span>{isCurrentAnswerCorrect ? 'Correct' : 'Wrong'}</span>
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-sm bg-yellow-600/20 text-yellow-400 border border-yellow-500/30 flex items-center space-x-1">
                          <AlertCircle className="w-4 h-4" />
                          <span>Not Attempted</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Question */}
                  <div className="bg-gray-800/50 backdrop-blur-sm p-4 sm:p-6 rounded-md border border-gray-700/50 shadow-md">
                    <p className="text-white text-base leading-relaxed">{currentReviewQuestion?.question}</p>
                  </div>

                  {/* Options with highlighting */}
                  <div className="flex flex-col gap-3 sm:gap-4">
                    {currentReviewQuestion &&
                      Object.entries(currentReviewQuestion.options).map(([key, value]) => {
                        const isSelected = selectedAnswers[currentReviewQuestion.id] === key;
                        const isCorrect = currentReviewQuestion.correctAnswer === key;
                        let optionStyle = '';
                        if (isCorrect) {
                          optionStyle = 'bg-green-600/20 border-green-500 text-green-100';
                        } else if (isSelected && !isCorrect) {
                          optionStyle = 'bg-red-600/20 border-red-500 text-red-100';
                        } else {
                          optionStyle = 'bg-gray-800/50 border-gray-600 text-gray-300';
                        }

                        return (
                          <div key={key} className={`w-full text-left p-3 sm:p-4 rounded-md border-2 ${optionStyle}`}>
                            <div className="flex items-start gap-3 sm:gap-4">
                              <div
                                className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-base font-semibold ${
                                  isCorrect
                                    ? 'bg-green-600 text-white'
                                    : isSelected && !isCorrect
                                    ? 'bg-red-600 text-white'
                                    : 'bg-gray-700 text-gray-300'
                                }`}
                              >
                                {key}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-base leading-relaxed">{value}</span>
                                  <div className="flex items-center space-x-2 ml-4">
                                    {isCorrect && (
                                      <span className="text-green-400 text-sm font-medium flex items-center space-x-1">
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>Correct Answer</span>
                                      </span>
                                    )}
                                    {isSelected && !isCorrect && (
                                      <span className="text-red-400 text-sm font-medium flex items-center space-x-1">
                                        <X className="w-4 h-4" />
                                        <span>Your Answer</span>
                                      </span>
                                    )}
                                    {isSelected && isCorrect && (
                                      <span className="text-green-400 text-sm font-medium flex items-center space-x-1">
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>Your Answer</span>
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  {/* Explanation and Formula */}
                  {currentReviewQuestion && (
                    <div className="space-y-4">
                      <div className="p-4 rounded-md" style={{ backgroundColor: '#0F0F0F' }}>
                        <h4 className="text-white text-base mb-2">Explanation</h4>
                        <p className="text-gray-300 text-sm leading-relaxed">{currentReviewQuestion.explanation || 'No explanation available.'}</p>
                      </div>
                      {currentReviewQuestion.formula && (
                        <div className="p-4 rounded-md" style={{ backgroundColor: '#0F0F0F' }}>
                          <h4 className="text-white text-base mb-2">Formula</h4>
                          <p className="text-gray-300 text-sm leading-relaxed">{currentReviewQuestion.formula}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Review Navigation */}
              <div className="p-3 sm:p-4 border-t border-gray-700" style={{ backgroundColor: '#0F0F0F' }}>
                <div className="flex items-center justify-between">
                  <button
                    onClick={handlePrevReviewQuestion}
                    disabled={reviewQuestionIndex === 0}
                    className="flex items-center space-x-2 px-4 py-2 text-white rounded-md hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <div className="text-center">
                    <div className="text-white text-sm">Question {reviewQuestionIndex + 1} of {mockTestData.totalQuestions}</div>
                  </div>

                  {reviewQuestionIndex === mockTestData.questions.length - 1 ? (
                    <button
                      onClick={handleNextReviewQuestion}
                      className="flex items-center space-x-2 px-6 py-2 text-white rounded-md hover:bg-gray-900 transition-all text-sm" style={{ backgroundColor: '#0F0F0F' }}
                    >
                      <BarChart3 className="w-4 h-4" />
                      <span>Detailed Analysis</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleNextReviewQuestion}
                      className="flex items-center space-x-2 px-4 py-2 text-white bg-[#0F0F0F] hover:bg-gray-900 rounded-md transition-colors text-sm"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : 
          
          /* Show Test Results if completed but not in review mode */
          testCompleted && !showQuestionReview ? (
            <>
              {/* Analysis Header */}
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-600" style={{ backgroundColor: '#0F0F0F' }}>
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-md">
                    <BarChart3 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl text-white">Test Results</h2>
                    <p className="text-gray-300 text-sm">Proud of your effort! Now let's aim even higher.</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-white p-2 rounded-md hover:bg-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Analysis Content - Keep existing results content */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                {/* Existing results content would go here - keeping it unchanged */}
                <div className="text-white text-center">
                  <h3 className="text-lg mb-4">Test completed successfully!</h3>
                  <button
                    onClick={onClose}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Close
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Test Interface - Original daily test layout */
            <>
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 space-y-3 sm:space-y-0" style={{ backgroundColor: '#0F0F0F' }}>
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="p-1.5 rounded-md">
                    <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg text-white leading-tight">{mockTestData.title}</h2>
                    <p className="text-gray-300 text-xs sm:text-sm">{mockTestData.totalQuestions} Questions • {mockTestData.duration} minutes</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end space-x-3">
                  <div className="flex items-center space-x-2 bg-red-600/20 border border-red-500/30 px-3 sm:px-4 py-1.5 sm:py-2 rounded-md backdrop-blur-sm">
                    <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-red-400" />
                    <span className="text-red-400 font-mono text-sm sm:text-base">{formatTime(timeLeft)}</span>
                  </div>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-white p-1.5 rounded-md hover:bg-gray-700 transition-colors"
                  >
                    <X className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-1 overflow-hidden">
                <div className="flex-1 flex flex-col">
                  {/* Question Header */}
                  <div className="p-3 sm:p-4 border-b border-gray-700" style={{ backgroundColor: '#0F0F0F' }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 sm:space-x-3">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-white text-base sm:text-lg">Q{currentQuestionIndex + 1}</span>
                          {markedForReview.has(currentQuestion.id) && (
                            <Flag className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
                          )}
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full border ${getSubjectColor(currentQuestion.subject)}`}>
                          {currentQuestion.subject}
                        </span>
                      </div>
                      <span className="text-gray-400 text-xs sm:text-sm">
                        {currentQuestionIndex + 1} of {mockTestData.totalQuestions}
                      </span>
                    </div>
                  </div>

                  {/* Question Content */}
                  <div className="flex-1 p-3 sm:p-4 lg:p-6 overflow-y-auto">
                    <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
                      <div className="bg-gray-800/50 backdrop-blur-sm p-4 sm:p-6 rounded-md border border-gray-700/50 shadow-md">
                        <p className="text-white text-base leading-relaxed">{currentQuestion.question}</p>
                      </div>

                      <div className="flex flex-col gap-3 sm:gap-4">
                        {Object.entries(currentQuestion.options).map(([key, value]) => (
                          <button
                            key={key}
                            onClick={() => handleAnswerSelect(key)}
                            className={`w-full text-left p-3 sm:p-4 rounded-md border-2 transition-all duration-200 group ${
                              selectedAnswers[currentQuestion.id] === key
                                ? 'bg-gradient-to-r from-blue-600 to-blue-500 border-blue-400 text-white shadow-md shadow-blue-500/25'
                                : 'bg-gray-800/50 backdrop-blur-sm border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 hover:shadow-sm'
                            }`}
                          >
                            <div className="flex items-start gap-3 sm:gap-4">
                              <div
                                className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-base font-semibold ${
                                  selectedAnswers[currentQuestion.id] === key
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'bg-gray-700 text-gray-300 group-hover:bg-gray-600'
                                }`}
                              >
                                {key}
                              </div>
                              <span className="flex-1 text-base leading-relaxed">{value}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="p-3 sm:p-4 border-t border-gray-700 bg-gray-800">
                    <div className="flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0">
                      <div className="flex items-center space-x-2 sm:space-x-3 w-full sm:w-auto gap-3">
                        <button
                          onClick={handleBack}
                          disabled={currentQuestionIndex === 0}
                          className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-3 sm:px-4 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                        >
                          <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden sm:inline">Previous</span>
                          <span className="sm:hidden">Prev</span>
                        </button>

                        <button
                          onClick={handleMarkForReview}
                          className={`flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-3 sm:px-4 py-2 rounded-md transition-colors text-sm ${
                            markedForReview.has(currentQuestion.id)
                              ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                              : 'bg-gray-700 text-white hover:bg-gray-600'
                          }`}
                        >
                          <Flag className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden sm:inline">{markedForReview.has(currentQuestion.id) ? 'Unmark' : 'Mark for Review'}</span>
                          <span className="sm:hidden">{markedForReview.has(currentQuestion.id) ? 'Unmark' : 'Mark'}</span>
                        </button>
                      </div>

                      <div className="w-full sm:w-auto">
                        {currentQuestionIndex === mockTestData.questions.length - 1 ? (
                          <button
                            onClick={() => setShowSubmitConfirm(true)}
                            className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-md hover:from-green-700 hover:to-green-600 transition-all text-sm shadow-md shadow-green-500/25"
                          >
                            Submit Test
                          </button>
                        ) : (
                          <button
                            onClick={handleNext}
                            className="w-full sm:w-auto flex items-center justify-center space-x-1.5 px-3 sm:px-4 py-2 text-white bg-[#0F0F0F] hover:bg-green-500 rounded-md transition-all text-sm"
                          >
                            <span>Next</span>
                            <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-60 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 rounded-lg border border-gray-600 p-6 max-w-md w-full">
            <h3 className="text-lg text-white mb-4">Submit Test</h3>
            <p className="text-gray-300 mb-4">Are you sure you want to submit the test?</p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="flex-1 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleFinalSubmit}
                className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DailyTest;





// import React, { useState, useEffect } from 'react';
// import { X, ChevronLeft, ChevronRight, Clock, BookOpen, Flag, AlertCircle, BarChart3, CheckCircle2, Menu } from 'lucide-react';

// interface Question {
//   id: number;
//   question: string;
//   options: {
//     A: string;
//     B: string;
//     C: string;
//     D: string;
//   };
//   correctAnswer: string;
//   subject: 'Physics' | 'Chemistry' | 'Mathematics';
//   explanation?: string;
//   formula?: string;
// }

// interface TestData {
//   id: string;
//   title: string;
//   duration: number;
//   totalQuestions: number;
//   questions: Question[];
// }

// interface DailyTestProps {
//   isOpen: boolean;
//   onClose: () => void;
//   testType?: 'daily' | 'full-length';
//   splitView?: boolean;
// }

// const DailyTest: React.FC<DailyTestProps> = ({
//   isOpen,
//   onClose,
//   testType = 'daily',
//   splitView = false,
// }) => {
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//   const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
//   const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
//   const [timeLeft, setTimeLeft] = useState(0);
//   const [testStarted, setTestStarted] = useState(false);
//   const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
//   const [testCompleted, setTestCompleted] = useState(false);
//   const [currentSubject, setCurrentSubject] = useState<'Mathematics' | 'Physics' | 'Chemistry'>('Mathematics');
//   const [visitedQuestions, setVisitedQuestions] = useState<Set<number>>(new Set([1]));
//   const [showQuestionReview, ] = useState(false);
//   const [showDetailedAnalysis, setShowDetailedAnalysis] = useState(false);
//   const [reviewQuestionIndex, setReviewQuestionIndex] = useState(0);
//   const [showNavigationPanel, setShowNavigationPanel] = useState(false);

//   // Mock data with more questions for full-length test
//   const mockTestData: TestData = {
//     id: 'test_001',
//     title: testType === 'daily' ? 'Daily Test' : 'JEE Main Full Length Test',
//     duration: testType === 'daily' ? 60 : 180,
//     totalQuestions: testType === 'daily' ? 10 : 75,
//     questions: Array.from({ length: testType === 'daily' ? 10 : 75 }, (_, i) => ({
//       id: i + 1,
//       question: i === 24 ? 
//         "If in the expansion of (1 + x)^p (1 - x)^q, the coefficients of x and x^2 are 1 and -2, respectively, then p^2 + q^2 is equal to" :
//         `Sample question ${i + 1} for ${['Mathematics', 'Physics', 'Chemistry'][i % 3]}. This is a representative question to demonstrate the interface layout.`,
//       options: {
//         A: i === 24 ? "8" : `Option A for Q${i + 1}`,
//         B: i === 24 ? "18" : `Option B for Q${i + 1}`,
//         C: i === 24 ? "13" : `Option C for Q${i + 1}`,
//         D: i === 24 ? "3" : `Option D for Q${i + 1}`,
//       },
//       correctAnswer: "C",
//       subject: ['Mathematics', 'Physics', 'Chemistry'][i % 3] as 'Mathematics' | 'Physics' | 'Chemistry',
//       explanation: "Sample explanation for the question.",
//       formula: "Sample formula if applicable",
//     }))
//   };

//   const currentQuestion = mockTestData.questions[currentQuestionIndex];

//   // Timer effect
//   useEffect(() => {
//     if (testStarted && timeLeft > 0 && !testCompleted) {
//       const timer = setInterval(() => {
//         setTimeLeft((prev) => {
//           if (prev <= 1) {
//             setTestCompleted(true);
//             return 0;
//           }
//           return prev - 1;
//         });
//       }, 1000);
//       return () => clearInterval(timer);
//     }
//   }, [testStarted, timeLeft, testCompleted]);

//   // Initialize timer
//   useEffect(() => {
//     if (isOpen && !testStarted) {
//       setTimeLeft(mockTestData.duration * 60);
//       setTestStarted(true);
//     }
//   }, [isOpen, testStarted, mockTestData.duration]);

//   const formatTime = (seconds: number) => {
//     const hours = Math.floor(seconds / 3600);
//     const minutes = Math.floor((seconds % 3600) / 60);
//     const secs = seconds % 60;
//     return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
//   };

//   const handleFinalSubmit = () => {
//     setTestCompleted(true);
//     setShowSubmitConfirm(false);
//   };

//   const handleAnswerSelect = (option: string) => {
//     setSelectedAnswers((prev) => ({
//       ...prev,
//       [currentQuestion.id]: option,
//     }));
//   };

//   const handleClearResponse = () => {
//     setSelectedAnswers((prev) => {
//       const newAnswers = { ...prev };
//       delete newAnswers[currentQuestion.id];
//       return newAnswers;
//     });
//   };

//   const handleMarkForReview = () => {
//     setMarkedForReview((prev) => {
//       const newSet = new Set(prev);
//       if (newSet.has(currentQuestion.id)) {
//         newSet.delete(currentQuestion.id);
//       } else {
//         newSet.add(currentQuestion.id);
//       }
//       return newSet;
//     });
//   };

//   const handleQuestionNavigation = (questionId: number) => {
//     setCurrentQuestionIndex(questionId - 1);
//     setVisitedQuestions(prev => new Set([...prev, questionId]));
//     // Close navigation panel on mobile after selection
//     if (window.innerWidth < 768) {
//       setShowNavigationPanel(false);
//     }
//   };

//   const handleNext = () => {
//     if (currentQuestionIndex < mockTestData.questions.length - 1) {
//       const nextIndex = currentQuestionIndex + 1;
//       setCurrentQuestionIndex(nextIndex);
//       setVisitedQuestions(prev => new Set([...prev, nextIndex + 1]));
//     }
//   };

//   const handleBack = () => {
//     if (currentQuestionIndex > 0) {
//       setCurrentQuestionIndex((prev) => prev - 1);
//     }
//   };

//   const handleNextReviewQuestion = () => {
//     if (reviewQuestionIndex < mockTestData.questions.length - 1) {
//       setReviewQuestionIndex((prev) => prev + 1);
//     } else {
//       setShowDetailedAnalysis(true);
//     }
//   };

//   const handlePrevReviewQuestion = () => {
//     if (reviewQuestionIndex > 0) {
//       setReviewQuestionIndex((prev) => prev - 1);
//     }
//   };

//   const getSubjectColor = (subject: string) => {
//     switch (subject) {
//       case 'Physics':
//         return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
//       case 'Chemistry':
//         return 'bg-green-500/20 text-green-400 border-green-500/30';
//       case 'Mathematics':
//         return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
//       default:
//         return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
//     }
//   };

//   const getQuestionStatus = (questionId: number) => {
//     const isAnswered = !!selectedAnswers[questionId];
//     const isVisited = visitedQuestions.has(questionId);
//     const isMarked = markedForReview.has(questionId);
    
//     if (isAnswered && isMarked) return 'answered-marked';
//     if (isAnswered) return 'answered';
//     if (isMarked) return 'marked';
//     if (isVisited) return 'visited';
//     return 'not-visited';
//   };

//   const getQuestionStatusStyle = (questionId: number) => {
//     const status = getQuestionStatus(questionId);
//     switch (status) {
//       case 'answered':
//         return 'bg-black text-white border border-gray-600';
//       case 'answered-marked':
//         return 'bg-black text-white border border-yellow-400';
//       case 'marked':
//         return 'bg-red-600 text-white';
//       case 'visited':
//         return 'bg-red-600 text-white';
//       case 'not-visited':
//       default:
//         return 'bg-gray-600 text-white hover:bg-gray-500';
//     }
//   };

//   const calculateStats = () => {
//     const total = mockTestData.totalQuestions;
//     const answered = Object.keys(selectedAnswers).length;
//     const notAnswered = visitedQuestions.size - answered;
//     const skipped = total - visitedQuestions.size;
//     return { total, answered, notAnswered, skipped };
//   };

//   if (!isOpen) return null;

//   const currentReviewQuestion = showQuestionReview ? mockTestData.questions[reviewQuestionIndex] : null;
//   const isCurrentAnswerCorrect = currentReviewQuestion ? selectedAnswers[currentReviewQuestion.id] === currentReviewQuestion.correctAnswer : false;
//   const isCurrentAnswered = currentReviewQuestion ? !!selectedAnswers[currentReviewQuestion.id] : false;

//   if (testCompleted) {
//     return (
//       <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4">
//         <div className="bg-gray-900 rounded-lg border border-gray-600 w-full max-w-2xl">
//           <div className="p-6">
//             <h2 className="text-xl text-white mb-4">Test Completed!</h2>
//             <p className="text-gray-300">Your responses have been saved successfully.</p>
//             <button
//               onClick={onClose}
//               className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//             >
//               Close
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const stats = calculateStats();

//   // Full-length test: full screen layout with mobile responsiveness
//   if (testType === 'full-length') {
//     return (
//       <>
//         <div className="fixed inset-0 z-50 bg-black flex">
//           <div className="w-full h-full flex flex-col bg-black">
            
//             {/* Header with Subject Tabs - Mobile Responsive */}
//             <div className="bg-black border-b border-gray-600">
//               <div className="flex items-center justify-between p-2 sm:p-4">
//                 <div className="flex space-x-1 overflow-x-auto">
//                   {['Mathematics', 'Physics', 'Chemistry'].map((subject) => (
//                     <button
//                       key={subject}
//                       onClick={() => setCurrentSubject(subject as any)}
//                       className={`px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm transition-colors whitespace-nowrap ${
//                         currentSubject === subject
//                           ? 'bg-gray-600 text-white'
//                           : 'text-gray-400 hover:text-white hover:bg-gray-700'
//                       }`}
//                     >
//                       {subject}
//                     </button>
//                   ))}
//                 </div>
                
//                 <div className="flex items-center space-x-2 sm:space-x-4">
//                   {/* Mobile Navigation Toggle */}
//                   <button
//                     onClick={() => setShowNavigationPanel(!showNavigationPanel)}
//                     className="md:hidden text-gray-400 hover:text-white p-2 rounded-md hover:bg-gray-700"
//                   >
//                     <Menu className="w-5 h-5" />
//                   </button>
                  
//                   <div className="flex items-center space-x-2 text-red-400">
//                     <Clock className="w-4 h-4" />
//                     <span className="font-mono text-sm sm:text-lg">{formatTime(timeLeft)}</span>
//                   </div>
//                   <button
//                     onClick={onClose}
//                     className="text-gray-400 hover:text-white"
//                   >
//                     <X className="w-4 h-4 sm:w-5 sm:h-5" />
//                   </button>
//                 </div>
//               </div>
//             </div>

//             <div className="flex flex-1 overflow-hidden relative">
//               {/* Main Question Area */}
//               <div className="flex-1 flex flex-col">
                
//                 {/* Question Header */}
//                 <div className="p-2 sm:p-4 border-b border-gray-600" style={{ backgroundColor: '#0F0F0F' }}>
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center space-x-2 sm:space-x-3">
//                       <span className="text-white text-base sm:text-lg font-medium">
//                         {currentQuestionIndex + 1}. 
//                       </span>
//                       {markedForReview.has(currentQuestion.id) && (
//                         <Flag className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
//                       )}
//                       <span className={`text-xs px-2 py-1 rounded-full border ${getSubjectColor(currentQuestion.subject)}`}>
//                         {currentQuestion.subject}
//                       </span>
//                     </div>
//                     <span className="text-gray-400 text-xs sm:text-sm">
//                       {currentQuestionIndex + 1} of {mockTestData.totalQuestions}
//                     </span>
//                   </div>
//                 </div>

//                 {/* Question Content */}
//                 <div className="flex-1 p-3 sm:p-6 overflow-y-auto">
//                   <div className="max-w-4xl mx-auto">
//                     {/* Question */}
//                     <div className="p-3 sm:p-6 rounded-lg mb-4 sm:mb-6" style={{ backgroundColor: '#0F0F0F' }}>
//                       <p className="text-white text-sm sm:text-base leading-relaxed">
//                         {currentQuestion.question}
//                       </p>
//                     </div>

//                     {/* Options */}
//                     <div className="space-y-3 sm:space-y-4">
//                      {Object.entries(currentQuestion.options).map(([key, value]) => (
//                         <button
//                           key={key}
//                           onClick={() => handleAnswerSelect(key)}
//                           style={{ backgroundColor: '#0F0F0F' }}
//                           className={`w-full text-left p-3 sm:p-4 rounded-lg border-2 transition-all mb-3 ${
//                             selectedAnswers[currentQuestion.id] === key
//                               ? 'border-blue-400 text-blue-100'
//                               : 'border-gray-600 text-gray-300 hover:border-gray-500'
//                           }`}
//                         >
//                           <div className="flex items-center space-x-3 sm:space-x-4">
//                             <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-md flex items-center justify-center text-sm sm:text-base font-semibold ${
//                               selectedAnswers[currentQuestion.id] === key
//                                 ? 'bg-gray-600 text-white'
//                                 : 'bg-gray-700 text-gray-300'
//                             }`}>
//                               {key}
//                             </div>
//                             <span className="flex-1 text-sm sm:text-base">{value}</span>
//                           </div>
//                         </button>
//                       ))}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Bottom Controls - Mobile Responsive */}
//                 <div className="bg-gray-800 p-3 sm:p-4 border-t border-gray-600">
//                   <div className="flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0">
//                     <div className="flex space-x-2 sm:space-x-3 w-full sm:w-auto">
//                       <button
//                         onClick={handleMarkForReview}
//                         className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg transition-colors text-xs sm:text-sm ${
//                           markedForReview.has(currentQuestion.id)
//                             ? 'bg-yellow-600 text-white hover:bg-yellow-700'
//                             : 'bg-gray-700 text-white hover:bg-gray-600'
//                         }`}
//                       >
//                         {markedForReview.has(currentQuestion.id) ? 'Unmark' : 'Mark'}
//                       </button>
//                       <button
//                         onClick={handleClearResponse}
//                         className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-xs sm:text-sm"
//                       >
//                         Clear
//                       </button>
//                     </div>
                    
//                     <div className="flex space-x-2 sm:space-x-3 w-full sm:w-auto">
//                       <button
//                         onClick={handleBack}
//                         disabled={currentQuestionIndex === 0}
//                         className="flex-1 sm:flex-none flex items-center justify-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs sm:text-sm"
//                       >
//                         <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
//                         <span>Back</span>
//                       </button>
                      
//                       {currentQuestionIndex === mockTestData.questions.length - 1 ? (
//                         <button
//                           onClick={() => setShowSubmitConfirm(true)}
//                           className="flex-1 sm:flex-none px-4 sm:px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-xs sm:text-sm"
//                         >
//                           Submit Test
//                         </button>
//                       ) : (
//                         <button
//                           onClick={handleNext}
//                           className="flex-1 sm:flex-none flex items-center justify-center space-x-1 sm:space-x-2 px-4 sm:px-6 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-colors font-medium text-xs sm:text-sm"
//                         >
//                           <span>Save & Next</span>
//                           <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
//                         </button>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Question Navigation Panel - Mobile Responsive */}
//               <div className={`${showNavigationPanel ? 'block' : 'hidden'} md:block absolute md:relative right-0 top-0 bottom-0 w-full sm:w-80 md:w-80 border-l border-gray-600 flex flex-col bg-black md:bg-transparent z-10`} style={{ backgroundColor: '#0F0F0F' }}>
                
//                 {/* Mobile Close Button */}
//                 <div className="md:hidden flex justify-between items-center p-4 border-b border-gray-600">
//                   <span className="text-white font-medium">Question Navigation</span>
//                   <button
//                     onClick={() => setShowNavigationPanel(false)}
//                     className="text-gray-400 hover:text-white"
//                   >
//                     <X className="w-5 h-5" />
//                   </button>
//                 </div>

//                 {/* Stats Header */}
//                 <div className="p-4 border-b border-gray-600">
//                   <div className="grid grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm">
//                     <div className="flex justify-between items-center">
//                       <span className="text-gray-400">Not Visited</span>
//                       <span className="bg-gray-600 text-white px-2 py-1 rounded text-xs">
//                         {stats.skipped}
//                       </span>
//                     </div>
//                     <div className="flex justify-between items-center">
//                       <span className="text-gray-400">Not Answered</span>
//                       <span className="bg-red-600 text-white px-2 py-1 rounded text-xs">
//                         {stats.notAnswered}
//                       </span>
//                     </div>
//                     <div className="flex justify-between items-center">
//                       <span className="text-gray-400">Answered</span>
//                       <span className="bg-black text-white px-2 py-1 rounded text-xs">
//                         {stats.answered}
//                       </span>
//                     </div>
//                     <div className="flex justify-between items-center">
//                       <span className="text-gray-400">Skipped</span>
//                       <span className="bg-black text-white px-2 py-1 rounded text-xs">
//                         0
//                       </span>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Question Grid */}
//                 <div className="flex-1 p-4 overflow-y-auto min-h-0">
//                   <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 pb-4">
//                     {Array.from({ length: mockTestData.totalQuestions }, (_, i) => {
//                       const questionId = i + 1;
//                       const isCurrentQuestion = currentQuestionIndex === i;
                      
//                       return (
//                         <button
//                           key={questionId}
//                           onClick={() => handleQuestionNavigation(questionId)}
//                           className={`w-10 h-10 rounded text-xs sm:text-sm font-medium transition-colors ${
//                             isCurrentQuestion
//                               ? 'bg-white text-black ring-2 ring-gray-400'
//                               : getQuestionStatusStyle(questionId)
//                           }`}
//                         >
//                           {questionId}
//                         </button>
//                       );
//                     })}
//                   </div>
//                 </div>

//                 {/* Submit Button - Only show after last question */}
//                 {currentQuestionIndex === mockTestData.questions.length - 1 && (
//                   <div className="p-4 border-t border-gray-600 flex-shrink-0">
//                     <button
//                       onClick={() => setShowSubmitConfirm(true)}
//                       className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
//                     >
//                       Submit Test
//                     </button>
//                   </div>
//                 )}
//               </div>

//               {/* Mobile Overlay */}
//               {showNavigationPanel && (
//                 <div 
//                   className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-5"
//                   onClick={() => setShowNavigationPanel(false)}
//                 />
//               )}
//             </div>
//           </div>
//         </div>
//       </>
//     );
//   }

//   // Daily test: original layout (unchanged)
//   return (
//     <>
//       <div
//         className={`fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-2 sm:p-4 ${
//           splitView ? 'sm:w-[70%] sm:right-0 sm:left-auto' : ''
//         }`}
//       >
//         <div className={`bg-black rounded-lg border border-gray-600 w-full h-full sm:h-[90vh] flex flex-col shadow-lg ${
//           splitView ? 'sm:max-w-none' : 'max-w-4xl'
//         }`}>
//           {/* Show Question Review if in review mode */}
//           {testCompleted && showQuestionReview && !showDetailedAnalysis ? (
//             <>
//               {/* Review Header */}
//               <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-600" style={{ backgroundColor: '#0F0F0F' }}>
//                 <div className="flex items-center space-x-3">
//                   <div className="p-2 rounded-md">
//                     <BookOpen className="w-5 h-5 text-white" />
//                   </div>
//                   <div>
//                     <h2 className="text-xl text-white">Question Review</h2>
//                     <p className="text-gray-300 text-sm">Review each question with correct answers</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center space-x-3">
//                   <div className="text-white text-sm">
//                     {reviewQuestionIndex + 1} of {mockTestData.totalQuestions}
//                   </div>
//                   <button
//                     onClick={onClose}
//                     className="text-gray-400 hover:text-white p-2 rounded-md hover:bg-gray-700 transition-colors"
//                   >
//                     <X className="w-5 h-5" />
//                   </button>
//                 </div>
//               </div>

//               {/* Question Review Content */}
//               <div className="flex-1 p-3 sm:p-4 lg:p-6 overflow-y-auto">
//                 <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
//                   {/* Question Status Badge */}
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center space-x-3">
//                       <span className="text-white text-lg">Q{reviewQuestionIndex + 1}</span>
//                       <span className={`text-xs px-2 py-1 rounded-full border ${getSubjectColor(currentReviewQuestion?.subject || 'Mathematics')}`}>
//                         {currentReviewQuestion?.subject}
//                       </span>
//                       {isCurrentAnswered ? (
//                         <span
//                           className={`px-3 py-1 rounded-full text-sm flex items-center space-x-1 ${
//                             isCurrentAnswerCorrect
//                               ? 'bg-green-600/20 text-green-400 border border-green-500/30'
//                               : 'bg-red-600/20 text-red-400 border border-red-500/30'
//                           }`}
//                         >
//                           {isCurrentAnswerCorrect ? (
//                             <CheckCircle2 className="w-4 h-4" />
//                           ) : (
//                             <X className="w-4 h-4" />
//                           )}
//                           <span>{isCurrentAnswerCorrect ? 'Correct' : 'Wrong'}</span>
//                         </span>
//                       ) : (
//                         <span className="px-3 py-1 rounded-full text-sm bg-yellow-600/20 text-yellow-400 border border-yellow-500/30 flex items-center space-x-1">
//                           <AlertCircle className="w-4 h-4" />
//                           <span>Not Attempted</span>
//                         </span>
//                       )}
//                     </div>
//                   </div>

//                   {/* Question */}
//                   <div className="bg-gray-800/50 backdrop-blur-sm p-4 sm:p-6 rounded-md border border-gray-700/50 shadow-md">
//                     <p className="text-white text-base leading-relaxed">{currentReviewQuestion?.question}</p>
//                   </div>

//                   {/* Options with highlighting */}
//                   <div className="flex flex-col gap-3 sm:gap-4">
//                     {currentReviewQuestion &&
//                       Object.entries(currentReviewQuestion.options).map(([key, value]) => {
//                         const isSelected = selectedAnswers[currentReviewQuestion.id] === key;
//                         const isCorrect = currentReviewQuestion.correctAnswer === key;
//                         let optionStyle = '';
//                         if (isCorrect) {
//                           optionStyle = 'bg-green-600/20 border-green-500 text-green-100';
//                         } else if (isSelected && !isCorrect) {
//                           optionStyle = 'bg-red-600/20 border-red-500 text-red-100';
//                         } else {
//                           optionStyle = 'bg-gray-800/50 border-gray-600 text-gray-300';
//                         }

//                         return (
//                           <div key={key} className={`w-full text-left p-3 sm:p-4 rounded-md border-2 ${optionStyle}`}>
//                             <div className="flex items-start gap-3 sm:gap-4">
//                               <div
//                                 className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-base font-semibold ${
//                                   isCorrect
//                                     ? 'bg-green-600 text-white'
//                                     : isSelected && !isCorrect
//                                     ? 'bg-red-600 text-white'
//                                     : 'bg-gray-700 text-gray-300'
//                                 }`}
//                               >
//                                 {key}
//                               </div>
//                               <div className="flex-1">
//                                 <div className="flex items-center justify-between">
//                                   <span className="text-base leading-relaxed">{value}</span>
//                                   <div className="flex items-center space-x-2 ml-4">
//                                     {isCorrect && (
//                                       <span className="text-green-400 text-sm font-medium flex items-center space-x-1">
//                                         <CheckCircle2 className="w-4 h-4" />
//                                         <span>Correct Answer</span>
//                                       </span>
//                                     )}
//                                     {isSelected && !isCorrect && (
//                                       <span className="text-red-400 text-sm font-medium flex items-center space-x-1">
//                                         <X className="w-4 h-4" />
//                                         <span>Your Answer</span>
//                                       </span>
//                                     )}
//                                     {isSelected && isCorrect && (
//                                       <span className="text-green-400 text-sm font-medium flex items-center space-x-1">
//                                         <CheckCircle2 className="w-4 h-4" />
//                                         <span>Your Answer</span>
//                                       </span>
//                                     )}
//                                   </div>
//                                 </div>
//                               </div>
//                             </div>
//                           </div>
//                         );
//                       })}
//                   </div>

//                   {/* Explanation and Formula */}
//                   {currentReviewQuestion && (
//                     <div className="space-y-4">
//                       <div className="p-4 rounded-md" style={{ backgroundColor: '#0F0F0F' }}>
//                         <h4 className="text-white text-base mb-2">Explanation</h4>
//                         <p className="text-gray-300 text-sm leading-relaxed">{currentReviewQuestion.explanation || 'No explanation available.'}</p>
//                       </div>
//                       {currentReviewQuestion.formula && (
//                         <div className="p-4 rounded-md" style={{ backgroundColor: '#0F0F0F' }}>
//                           <h4 className="text-white text-base mb-2">Formula</h4>
//                           <p className="text-gray-300 text-sm leading-relaxed">{currentReviewQuestion.formula}</p>
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Review Navigation */}
//               <div className="p-3 sm:p-4 border-t border-gray-700" style={{ backgroundColor: '#0F0F0F' }}>
//                 <div className="flex items-center justify-between">
//                   <button
//                     onClick={handlePrevReviewQuestion}
//                     disabled={reviewQuestionIndex === 0}
//                     className="flex items-center space-x-2 px-4 py-2 text-white rounded-md hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
//                   >
//                     <ChevronLeft className="w-4 h-4" />
//                     <span>Previous</span>
//                   </button>

//                   <div className="text-center">
//                     <div className="text-white text-sm">Question {reviewQuestionIndex + 1} of {mockTestData.totalQuestions}</div>
//                   </div>

//                   {reviewQuestionIndex === mockTestData.questions.length - 1 ? (
//                     <button
//                       onClick={handleNextReviewQuestion}
//                       className="flex items-center space-x-2 px-6 py-2 text-white rounded-md hover:bg-gray-900 transition-all text-sm" style={{ backgroundColor: '#0F0F0F' }}
//                     >
//                       <BarChart3 className="w-4 h-4" />
//                       <span>Detailed Analysis</span>
//                     </button>
//                   ) : (
//                     <button
//                       onClick={handleNextReviewQuestion}
//                       className="flex items-center space-x-2 px-4 py-2 text-white bg-[#0F0F0F] hover:bg-gray-900 rounded-md transition-colors text-sm"
//                     >
//                       <span>Next</span>
//                       <ChevronRight className="w-4 h-4" />
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </>
//           ) : 
          
//           /* Show Test Results if completed but not in review mode */
//           testCompleted && !showQuestionReview ? (
//             <>
//               {/* Analysis Header */}
//               <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-600" style={{ backgroundColor: '#0F0F0F' }}>
//                 <div className="flex items-center space-x-3">
//                   <div className="p-2 rounded-md">
//                     <BarChart3 className="w-5 h-5 text-white" />
//                   </div>
//                   <div>
//                     <h2 className="text-xl text-white">Test Results</h2>
//                     <p className="text-gray-300 text-sm">Proud of your effort! Now let's aim even higher.</p>
//                   </div>
//                 </div>
//                 <button
//                   onClick={onClose}
//                   className="text-gray-400 hover:text-white p-2 rounded-md hover:bg-gray-700 transition-colors"
//                 >
//                   <X className="w-5 h-5" />
//                 </button>
//               </div>

//               {/* Analysis Content - Keep existing results content */}
//               <div className="flex-1 overflow-y-auto p-4 sm:p-6">
//                 {/* Existing results content would go here - keeping it unchanged */}
//                 <div className="text-white text-center">
//                   <h3 className="text-lg mb-4">Test completed successfully!</h3>
//                   <button
//                     onClick={onClose}
//                     className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//                   >
//                     Close
//                   </button>
//                 </div>
//               </div>
//             </>
//           ) : (
//             /* Test Interface - Original daily test layout */
//             <>
//               {/* Header */}
//               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 space-y-3 sm:space-y-0" style={{ backgroundColor: '#0F0F0F' }}>
//                 <div className="flex items-center space-x-2 sm:space-x-3">
//                   <div className="p-1.5 rounded-md">
//                     <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
//                   </div>
//                   <div>
//                     <h2 className="text-base sm:text-lg text-white leading-tight">{mockTestData.title}</h2>
//                     <p className="text-gray-300 text-xs sm:text-sm">{mockTestData.totalQuestions} Questions • {mockTestData.duration} minutes</p>
//                   </div>
//                 </div>

//                 <div className="flex items-center justify-between sm:justify-end space-x-3">
//                   <div className="flex items-center space-x-2 bg-red-600/20 border border-red-500/30 px-3 sm:px-4 py-1.5 sm:py-2 rounded-md backdrop-blur-sm">
//                     <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-red-400" />
//                     <span className="text-red-400 font-mono text-sm sm:text-base">{formatTime(timeLeft)}</span>
//                   </div>
//                   <button
//                     onClick={onClose}
//                     className="text-gray-400 hover:text-white p-1.5 rounded-md hover:bg-gray-700 transition-colors"
//                   >
//                     <X className="w-4 h-4 sm:w-5 sm:h-5" />
//                   </button>
//                 </div>
//               </div>

//               <div className="flex flex-1 overflow-hidden">
//                 <div className="flex-1 flex flex-col">
//                   {/* Question Header */}
//                   <div className="p-3 sm:p-4 border-b border-gray-700" style={{ backgroundColor: '#0F0F0F' }}>
//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center space-x-2 sm:space-x-3">
//                         <div className="flex items-center space-x-1.5">
//                           <span className="text-white text-base sm:text-lg">Q{currentQuestionIndex + 1}</span>
//                           {markedForReview.has(currentQuestion.id) && (
//                             <Flag className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
//                           )}
//                         </div>
//                         <span className={`text-xs px-2 py-1 rounded-full border ${getSubjectColor(currentQuestion.subject)}`}>
//                           {currentQuestion.subject}
//                         </span>
//                       </div>
//                       <span className="text-gray-400 text-xs sm:text-sm">
//                         {currentQuestionIndex + 1} of {mockTestData.totalQuestions}
//                       </span>
//                     </div>
//                   </div>

//                   {/* Question Content */}
//                   <div className="flex-1 p-3 sm:p-4 lg:p-6 overflow-y-auto">
//                     <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
//                       <div className="bg-gray-800/50 backdrop-blur-sm p-4 sm:p-6 rounded-md border border-gray-700/50 shadow-md">
//                         <p className="text-white text-base leading-relaxed">{currentQuestion.question}</p>
//                       </div>

//                       <div className="flex flex-col gap-3 sm:gap-4">
//                         {Object.entries(currentQuestion.options).map(([key, value]) => (
//                           <button
//                             key={key}
//                             onClick={() => handleAnswerSelect(key)}
//                             className={`w-full text-left p-3 sm:p-4 rounded-md border-2 transition-all duration-200 group ${
//                               selectedAnswers[currentQuestion.id] === key
//                                 ? 'bg-gradient-to-r from-blue-600 to-blue-500 border-blue-400 text-white shadow-md shadow-blue-500/25'
//                                 : 'bg-gray-800/50 backdrop-blur-sm border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 hover:shadow-sm'
//                             }`}
//                           >
//                             <div className="flex items-start gap-3 sm:gap-4">
//                               <div
//                                 className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-base font-semibold ${
//                                   selectedAnswers[currentQuestion.id] === key
//                                     ? 'bg-white text-blue-600 shadow-sm'
//                                     : 'bg-gray-700 text-gray-300 group-hover:bg-gray-600'
//                                 }`}
//                               >
//                                 {key}
//                               </div>
//                               <span className="flex-1 text-base leading-relaxed">{value}</span>
//                             </div>
//                           </button>
//                         ))}
//                       </div>
//                     </div>
//                   </div>

//                   {/* Action Controls */}
//                   <div className="p-3 sm:p-4 border-t border-gray-700 bg-gray-800">
//                     <div className="flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0">
//                       <div className="flex items-center space-x-2 sm:space-x-3 w-full sm:w-auto gap-3">
//                         <button
//                           onClick={handleBack}
//                           disabled={currentQuestionIndex === 0}
//                           className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-3 sm:px-4 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
//                         >
//                           <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
//                           <span className="hidden sm:inline">Previous</span>
//                           <span className="sm:hidden">Prev</span>
//                         </button>

//                         <button
//                           onClick={handleMarkForReview}
//                           className={`flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-3 sm:px-4 py-2 rounded-md transition-colors text-sm ${
//                             markedForReview.has(currentQuestion.id)
//                               ? 'bg-yellow-600 text-white hover:bg-yellow-700'
//                               : 'bg-gray-700 text-white hover:bg-gray-600'
//                           }`}
//                         >
//                           <Flag className="w-3 h-3 sm:w-4 sm:h-4" />
//                           <span className="hidden sm:inline">{markedForReview.has(currentQuestion.id) ? 'Unmark' : 'Mark for Review'}</span>
//                           <span className="sm:hidden">{markedForReview.has(currentQuestion.id) ? 'Unmark' : 'Mark'}</span>
//                         </button>
//                       </div>

//                       <div className="w-full sm:w-auto">
//                         {currentQuestionIndex === mockTestData.questions.length - 1 ? (
//                           <button
//                             onClick={() => setShowSubmitConfirm(true)}
//                             className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-md hover:from-green-700 hover:to-green-600 transition-all text-sm shadow-md shadow-green-500/25"
//                           >
//                             Submit Test
//                           </button>
//                         ) : (
//                           <button
//                             onClick={handleNext}
//                             className="w-full sm:w-auto flex items-center justify-center space-x-1.5 px-3 sm:px-4 py-2 text-white bg-[#0F0F0F] hover:bg-green-500 rounded-md transition-all text-sm"
//                           >
//                             <span>Next</span>
//                             <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
//                           </button>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </>
//           )}
//         </div>
//       </div>

//       {/* Submit Confirmation Modal */}
//       {showSubmitConfirm && (
//         <div className="fixed inset-0 z-60 bg-black bg-opacity-50 flex items-center justify-center p-4">
//           <div className="bg-gray-800 rounded-lg border border-gray-600 p-6 max-w-md w-full">
//             <h3 className="text-lg text-white mb-4">Submit Test</h3>
//             <p className="text-gray-300 mb-4">Are you sure you want to submit the test?</p>
//             <div className="flex space-x-3">
//               <button
//                 onClick={() => setShowSubmitConfirm(false)}
//                 className="flex-1 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleFinalSubmit}
//                 className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
//               >
//                 Submit
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default DailyTest;