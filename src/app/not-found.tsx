"use client";

export default async function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-100 to-blue-100 dark:from-gray-900 dark:to-blue-900 p-6">
      <div className="max-w-3xl w-full text-center">
        <div className="mb-8">
          <svg
            className="w-64 h-64 mx-auto text-blue-500 dark:text-blue-300"
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="100"
              cy="100"
              r="80"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
            />
            <path
              d="M70 80 L90 100 L70 120 M110 80 L130 100 L110 120"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <circle cx="100" cy="100" r="10" fill="currentColor" />
          </svg>
        </div>
        <h1 className="text-6xl md:text-8xl font-bold text-gray-800 dark:text-gray-100 mb-4">
          404
        </h1>
        <p className="mb-4 text-xl text-gray-600">Oops! Page not found</p>
        <a href="/" className="text-blue-500 underline hover:text-blue-700">
          Return to Home
        </a>
      </div>
    </div>
  );
}
