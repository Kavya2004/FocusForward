"use client";

export default function FocusOverlay({
  visible,
  message,
}: {
  visible: boolean;
  message: string;
}) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 shadow-xl max-w-md text-center space-y-3 animate-fade-in">
        <h2 className="text-xl font-semibold">Focus Reset</h2>
        <p className="text-gray-600">{message}</p>
        <p className="text-sm text-gray-400">
          Take a breath. We’re adapting the lesson.
        </p>
      </div>
    </div>
  );
}
