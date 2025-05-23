const LoadingSpinner = ({ message = "Loading..." }: { message?: string }) => {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center z-[100]">
      <div className="relative w-24 h-24 md:w-32 md:h-32">
        <div
          className="absolute w-5 h-5 md:w-6 md:h-6 bg-primary rounded animate-spin-slow"
          style={{ top: '10%', left: '10%' }}
        ></div>
        <div
          className="absolute w-5 h-5 md:w-6 md:h-6 bg-accent rounded animate-spin-reverse"
          style={{ top: '10%', right: '10%' }}
        ></div>
        <div
          className="absolute w-5 h-5 md:w-6 md:h-6 bg-secondary-foreground rounded animate-spin-slow"
          style={{ bottom: '10%', left: '10%' }}
        ></div>
        <div
          className="absolute w-5 h-5 md:w-6 md:h-6 bg-primary/70 rounded animate-spin-reverse"
          style={{ bottom: '10%', right: '10%' }}
        ></div>
      </div>
      {message && <p className="mt-4 text-lg text-foreground font-semibold">{message}</p>}
    </div>
  );
};

export default LoadingSpinner;
