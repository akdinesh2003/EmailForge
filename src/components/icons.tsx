export function FloatingShapes() {
  const shapes = [
    { size: 'w-20 h-20', left: '10%', delay: '0s', duration: '20s' },
    { size: 'w-16 h-16', left: '80%', delay: '5s', duration: '25s' },
    { size: 'w-12 h-12', left: '60%', delay: '10s', duration: '30s' },
    { size: 'w-24 h-24', left: '30%', delay: '15s', duration: '15s' },
    { size: 'w-8 h-8', left: '90%', delay: '2s', duration: '35s' },
    { size: 'w-14 h-14', left: '5%', delay: '8s', duration: '22s' },
  ];

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      {shapes.map((shape, i) => (
        <div
          key={i}
          className={`absolute bottom-0 ${shape.size} animate-float rounded-full bg-primary/10`}
          style={{
            left: shape.left,
            animationDelay: shape.delay,
            animationDuration: shape.duration,
          }}
        />
      ))}
    </div>
  );
}
