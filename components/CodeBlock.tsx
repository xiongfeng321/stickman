
import React from 'react';

interface CodeBlockProps {
  title: string;
  color: 'blue' | 'green' | 'red' | 'yellow';
  children: React.ReactNode;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ title, color, children }) => {
  const colorClasses = {
    blue: 'border-blue-500 bg-blue-900/50 text-blue-200',
    green: 'border-green-500 bg-green-900/50 text-green-200',
    red: 'border-red-500 bg-red-900/50 text-red-200',
    yellow: 'border-yellow-500 bg-yellow-900/50 text-yellow-200',
  };

  return (
    <div className={`border-l-4 p-4 rounded-r-lg ${colorClasses[color]}`}>
      <h4 className="font-bold mb-2 text-white">{title}</h4>
      <div className="font-mono text-sm space-y-1">
        {children}
      </div>
    </div>
  );
};
