export default function ErrorMessage({ message = 'Something went wrong' }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">⚠ {message}</div>
  );
}
