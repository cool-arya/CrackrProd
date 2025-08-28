import React from 'react';

const LatexStyles: React.FC = () => {
  return (
    <style>{`
      /* MathJax styling */
      .MathJax {
        color: inherit !important;
        font-size: inherit !important;
      }
      
      .MathJax_Display {
        margin: 0.8em 0 !important;
        text-align: center !important;
      }
      
      mjx-container[jax="CHTML"][display="true"] {
        margin: 0.8em 0 !important;
        text-align: center !important;
      }
      
      mjx-container[jax="CHTML"] {
        color: inherit !important;
        font-size: inherit !important;
      }
      
      mjx-container[jax="CHTML"][display="true"] mjx-math {
        color: #f3f4f6 !important;
      }
      
      mjx-container[jax="CHTML"] mjx-math {
        color: #e5e7eb !important;
      }
      
      /* Ensure math elements inherit text color */
      .latex-content mjx-math {
        color: inherit !important;
      }
      
      .latex-content mjx-container {
        color: inherit !important;
      }
      
      /* Processing classes for MathJax */
      .tex2jax_process {
        /* This class tells MathJax to process this element */
      }
      
      .tex2jax_ignore {
        /* This class tells MathJax to ignore this element */
      }
      
      /* Content styling */
      .latex-content {
        color: inherit;
        line-height: 1.6;
      }
      
      .latex-content h1 {
        font-size: 1.4em;
        font-weight: 700;
        margin: 0.8em 0 0.5em 0;
        color: #f9fafb;
      }
      
      .latex-content h2 {
        font-size: 1.2em;
        font-weight: 650;
        margin: 0.7em 0 0.4em 0;
        color: #f3f4f6;
      }
      
      .latex-content h3 {
        font-size: 1.1em;
        font-weight: 600;
        margin: 0.6em 0 0.3em 0;
        color: #f3f4f6;
      }
      
      .latex-content p {
        margin: 0.4em 0;
        line-height: 1.6;
        color: inherit;
      }
      
      .latex-content ul {
        margin: 0.4em 0;
        padding-left: 1.5em;
      }
      
      .latex-content ol {
        margin: 0.4em 0;
        padding-left: 1.5em;
      }
      
      .latex-content li {
        margin: 0.3em 0;
        color: inherit;
      }
      
      .latex-content hr {
        margin: 1em 0;
        border: none;
        border-top: 1px solid #4b5563;
      }
      
      .latex-content .boxed {
        border: 2px solid #6b7280;
        padding: 0.8em;
        margin: 0.8em 0;
        border-radius: 6px;
        background-color: rgba(55, 65, 81, 0.2);
        display: inline-block;
        min-width: fit-content;
      }
      
      .latex-content strong {
        font-weight: 600;
        color: #f9fafb;
      }
      
      .latex-content em {
        font-style: italic;
        color: #e5e7eb;
      }
      
      .latex-content code {
        background-color: rgba(55, 65, 81, 0.3);
        padding: 0.2em 0.4em;
        border-radius: 3px;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 0.85em;
        color: #f3f4f6;
      }
      
      .latex-content pre {
        background-color: rgba(55, 65, 81, 0.3);
        padding: 1em;
        border-radius: 6px;
        overflow-x: auto;
        margin: 0.8em 0;
      }
      
      .latex-content pre code {
        background: none;
        padding: 0;
        color: inherit;
      }
      
      /* Fallback math styling for when MathJax isn't loaded */
      .latex-content span[style*="background: rgba(59, 130, 246"] {
        font-family: 'Times New Roman', serif;
        font-style: italic;
        border: 1px solid rgba(59, 130, 246, 0.3);
      }
      
      /* Responsive math display */
      @media (max-width: 640px) {
        mjx-container[jax="CHTML"][display="true"] {
          font-size: 0.9em;
        }
        
        .latex-content {
          font-size: 0.95em;
        }
      }
      
      /* Dark theme optimizations */
      @media (prefers-color-scheme: dark) {
        mjx-container[jax="CHTML"] {
          color: #e5e7eb !important;
        }
        
        mjx-container[jax="CHTML"][display="true"] mjx-math {
          color: #f3f4f6 !important;
        }
      }
      
      /* Animation for math rendering */
      mjx-container[jax="CHTML"] {
        opacity: 0;
        animation: fadeInMath 0.3s ease-in-out forwards;
      }
      
      @keyframes fadeInMath {
        from {
          opacity: 0;
          transform: translateY(2px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      
      /* Override any conflicting styles */
      .latex-content * {
        color: inherit;
      }
      
      /* Ensure proper spacing for math elements */
      .latex-content mjx-container + mjx-container {
        margin-left: 0.3em;
      }
      
      .latex-content p mjx-container {
        margin: 0 0.1em;
      }
    `}</style>
  );
};

export default LatexStyles;