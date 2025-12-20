
import React from 'react';
import { CertificationItem } from '../types';
import { ChevronRight, ExternalLink } from 'lucide-react';

interface CertificationCardProps {
  cert: CertificationItem;
  onEnroll: (id: string) => void;
}

const CertificationCard: React.FC<CertificationCardProps> = ({ cert, onEnroll }) => {
  const difficultyColors = {
    Beginner: 'bg-green-100 text-green-700',
    Intermediate: 'bg-blue-100 text-blue-700',
    Advanced: 'bg-red-100 text-red-700',
  };

  // Safe defaults for optional CertificationItem fields
  const difficulty = cert.difficulty || 'Intermediate';
  const description = cert.description || 'No description provided for this certification.';
  const provider = cert.provider || 'National Qualification';

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{provider}</span>
          <h3 className="text-lg font-bold text-gray-900 mt-1">{cert.name}</h3>
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${difficultyColors[difficulty]}`}>
          {difficulty}
        </span>
      </div>
      <p className="text-sm text-gray-600 mb-6 line-clamp-2">
        {description}
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => onEnroll(cert.id)}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1 transition-colors"
        >
          Enroll Now <ChevronRight size={16} />
        </button>
        <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-500">
          <ExternalLink size={18} />
        </button>
      </div>
    </div>
  );
};

export default CertificationCard;
