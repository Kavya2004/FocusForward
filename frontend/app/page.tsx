import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 text-center p-8 space-y-6">
      <h1 className="text-4xl font-bold">
        Learning that adapts to your brain
      </h1>

      <p className="text-gray-600 max-w-xl">
        NeuroFlow predicts disengagement and reshapes lessons in real time
        for ADHD learners.
      </p>

      <Link
        href="/session"
        className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition"
      >
        Start Focus Session
      </Link>
    </div>
  );
}
