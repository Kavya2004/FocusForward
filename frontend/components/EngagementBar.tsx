export default function EngagementBar({ score }: any) {
    const color = score > 75 ? 'bg-green-500' : score > 40 ? 'bg-yellow-500' : 'bg-red-500';
    
    return (
      <div className="w-full">
        <div className="flex justify-between text-sm mb-1">
          <span>Engagement Level</span>
          <span className="font-bold">{score}%</span>
        </div>
        <div className="w-full bg-gray-200 h-4 rounded">
          <div
            className={`${color} h-4 rounded transition-all duration-300`}
            style={{ width: `${score}%` }}
          />
        </div>
      </div>
    );
  }
  