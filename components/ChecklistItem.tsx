
import React, { useState } from 'react';

interface ChecklistItemProps {
  label: string;
}

export const ChecklistItem: React.FC<ChecklistItemProps> = ({ label }) => {
  const [isChecked, setIsChecked] = useState(false);

  const toggleCheck = () => setIsChecked(!isChecked);

  return (
    <div
      onClick={toggleCheck}
      className="flex items-center p-3 bg-gray-700/50 rounded-md cursor-pointer hover:bg-gray-700 transition-colors duration-200"
    >
      <div
        className={`w-6 h-6 rounded-full flex-shrink-0 mr-4 flex items-center justify-center border-2 ${
          isChecked ? 'bg-green-500 border-green-400' : 'border-gray-500'
        }`}
      >
        {isChecked && (
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      <span className={`flex-grow ${isChecked ? 'line-through text-gray-500' : 'text-gray-200'}`}>
        {label}
      </span>
    </div>
  );
};
