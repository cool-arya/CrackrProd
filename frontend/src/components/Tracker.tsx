import React, { useState } from 'react';

interface ConceptItem {
  title: string;
  description: string;
}

interface FocusItem {
  description: string;
}

interface Subject {
  name: string;
  concepts: ConceptItem[];
  focusAreas: FocusItem[];
}

const StudyTracker: React.FC = () => {
  const [subjects] = useState<Subject[]>([
    {
      name: "Maths",
      concepts: [
        {
          title: "Vector Algebra",
          description: "Scalar triple product, projections"
        },
        {
          title: "Definite Integration",
          description: "Substitution, limits, area problems"
        },
        {
          title: "Probability & P&C",
          description: "Conditional probability, complex arrangements"
        }
      ],
      focusAreas: [
        { description: "Strengthen basics of vector and coordinate systems" },
        { description: "Revise integration techniques regularly" },
        { description: "Solve high-level P&C and Olympiad-style problems" }
      ]
    },
    {
      name: "Physics",
      concepts: [
        {
          title: "Rotational Dynamics",
          description: "Torque, angular momentum, rolling motion"
        },
        {
          title: "Modern Physics",
          description: "Photoelectric effect, nuclear reactions"
        }
      ],
      focusAreas: [
        { description: "Focus on concept clarity before formulas" },
        { description: "Link formulas to physical meaning" }
      ]
    },
    {
      name: "Chemistry",
      concepts: [
        {
          title: "Chemical Thermodynamics",
          description: "Gibbs free energy, spontaneity"
        },
        {
          title: "Organic Reaction Mechanisms",
          description: "Rearrangements, named reactions"
        }
      ],
      focusAreas: [
        { description: "Create flowcharts for reaction mechanisms" },
        { description: "Solve numerical heavy topics regularly" }
      ]
    }
  ]);

  const [newSubject, setNewSubject] = useState({
    name: '',
    concept: { title: '', description: '' },
    focus: ''
  });

  const [editingSubject, setEditingSubject] = useState<number | null>(null);

  const addSubject = () => {
    if (newSubject.name && newSubject.concept.title) {
      const subject: Subject = {
        name: newSubject.name,
        concepts: [newSubject.concept],
        focusAreas: newSubject.focus ? [{ description: newSubject.focus }] : []
      };
      
      setNewSubject({
        name: '',
        concept: { title: '', description: '' },
        focus: ''
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="grid grid-cols-3 gap-6 mb-8 text-lg font-semibold">
          <div className="text-gray-300">Subjects</div>
          <div className="text-gray-300">Concepts</div>
          <div className="text-gray-300">Focus to Improve</div>
        </div>

        {/* Subject Cards */}
        <div className="space-y-6">
          {subjects.map((subject, index) => (
            <div key={index} className="bg-gray-800 rounded-lg p-6 shadow-lg border border-gray-700">
              <div className="grid grid-cols-3 gap-8">
                {/* Subject Name */}
                <div className="flex items-start">
                  <h2 className="text-xl font-bold text-white">{subject.name}</h2>
                </div>

                {/* Concepts */}
                <div className="space-y-4">
                  {subject.concepts.map((concept, conceptIndex) => (
                    <div key={conceptIndex} className="flex items-start space-x-3">
                      <div className="text-yellow-400 text-sm mt-1">•</div>
                      <div>
                        <span className="font-semibold text-white">{concept.title}</span>
                        <span className="text-gray-300"> – {concept.description}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Focus Areas */}
                <div className="space-y-4">
                  {subject.focusAreas.map((focus, focusIndex) => (
                    <div key={focusIndex} className="flex items-start space-x-3">
                      <div className="text-green-400 text-sm mt-1">•</div>
                      <div className="text-gray-300">{focus.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add New Subject Form */}
        <div className="mt-12 bg-gray-800 rounded-lg p-6 shadow-lg border border-gray-700">
          <h3 className="text-lg font-semibold mb-4 text-gray-200">Add New Subject</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Subject Name</label>
              <input
                type="text"
                value={newSubject.name}
                onChange={(e) => setNewSubject({...newSubject, name: e.target.value})}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Biology"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Concept</label>
              <input
                type="text"
                value={newSubject.concept.title}
                onChange={(e) => setNewSubject({
                  ...newSubject, 
                  concept: {...newSubject.concept, title: e.target.value}
                })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Genetics"
              />
              <input
                type="text"
                value={newSubject.concept.description}
                onChange={(e) => setNewSubject({
                  ...newSubject, 
                  concept: {...newSubject.concept, description: e.target.value}
                })}
                className="w-full px-3 py-2 mt-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Description..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Focus Area</label>
              <input
                type="text"
                value={newSubject.focus}
                onChange={(e) => setNewSubject({...newSubject, focus: e.target.value})}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="What to focus on..."
              />
            </div>
          </div>
          <button
            onClick={addSubject}
            className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-200 font-medium"
          >
            Add Subject
          </button>
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="text-2xl font-bold text-white">{subjects.length}</div>
            <div className="text-gray-400 text-sm">Total Subjects</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="text-2xl font-bold text-white">
              {subjects.reduce((acc, subject) => acc + subject.concepts.length, 0)}
            </div>
            <div className="text-gray-400 text-sm">Total Concepts</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="text-2xl font-bold text-white">
              {subjects.reduce((acc, subject) => acc + subject.focusAreas.length, 0)}
            </div>
            <div className="text-gray-400 text-sm">Focus Areas</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyTracker;