export default function Pill({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      className="px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-emerald-100 hover:to-emerald-200 text-gray-700 hover:text-emerald-700 rounded-xl text-sm font-medium border border-gray-200 hover:border-emerald-300 transition-all duration-200 transform hover:scale-105 shadow-sm hover:shadow-md"
    >
      {children}
    </button>
  );
}
