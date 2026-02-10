export default function EngagementBar({ score }: any) {
    return (
      <div className="w-full bg-gray-200 h-4 rounded">
        <div
          className="bg-blue-500 h-4 rounded"
          style={{ width: `${score}%` }}
        />
      </div>
    );
  }
  