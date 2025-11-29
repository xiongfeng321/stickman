
import React from 'react';

interface StepCardProps {
  step: string;
  title: string;
  emoji: string;
  children: React.ReactNode;
}

export const StepCard: React.FC<StepCardProps> = ({ step, title, emoji, children }) => {
  return (
    <section className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-8 shadow-md backdrop-blur-sm">
      <div className="flex items-center mb-4">
        <div className="bg-cyan-500 text-gray-900 rounded-full w-12 h-12 flex items-center justify-center font-bold text-2xl flex-shrink-0 mr-4">
          {step}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center">
            {title} <span className="text-2xl ml-2">{emoji}</span>
          </h2>
        </div>
      </div>
      <div className="pl-2 md:pl-16">
        {children}
      </div>
    </section>
  );
};
