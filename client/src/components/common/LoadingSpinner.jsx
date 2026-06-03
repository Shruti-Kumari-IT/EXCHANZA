export default function LoadingSpinner({ size = 'md', text }) {
  const sizeMap = { sm: 'h-5 w-5', md: 'h-8 w-8', lg: 'h-12 w-12', xl: 'h-16 w-16' };
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`${sizeMap[size]} animate-spin rounded-full border-2 border-slate-700 border-t-primary-500`} />
      {text && <p className="text-slate-400 text-sm">{text}</p>}
    </div>
  );
}
