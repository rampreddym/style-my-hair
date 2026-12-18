import { useState, useEffect, useRef } from "react";
import { Loader2, Lightbulb, ArrowLeftRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AIPreviewGeneratorProps {
  isGenerating: boolean;
  progress: number;
  beforeImage?: string;
  afterImage?: string;
  onProgressUpdate?: (progress: number) => void;
}

const generationTips = [
  "Pro tip: Thick curly hair works great with textured styles!",
  "Did you know? Your face shape affects which styles look best on you.",
  "Tip: Describe specific lengths for better results (e.g., '2 inches on top').",
  "Fun fact: Hair grows about 6 inches per year on average.",
  "Pro tip: Mention your hair texture for more accurate previews.",
  "Tip: Consider your lifestyle when choosing a new style.",
];

const generationStages = [
  { progress: 0, message: "Analyzing your photo..." },
  { progress: 20, message: "Understanding your hair type..." },
  { progress: 40, message: "Applying style preferences..." },
  { progress: 60, message: "Generating variations..." },
  { progress: 80, message: "Refining details..." },
  { progress: 95, message: "Almost ready..." },
];

export const AIPreviewGenerator = ({
  isGenerating,
  progress,
  beforeImage,
  afterImage,
}: AIPreviewGeneratorProps) => {
  const [currentTip, setCurrentTip] = useState(0);
  const [showComparison, setShowComparison] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);

  // Rotate tips
  useEffect(() => {
    if (!isGenerating) return;
    
    const interval = setInterval(() => {
      setCurrentTip(prev => (prev + 1) % generationTips.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isGenerating]);

  // Get current stage message
  const currentStage = generationStages.reduce((acc, stage) => 
    progress >= stage.progress ? stage : acc
  , generationStages[0]);

  const [sideBySide, setSideBySide] = useState(false);
  const lastTick = useRef(50);

  // Handle comparison slider (light haptic tick every 10%)
  const handleSliderMove = (clientX: number) => {
    if (!sliderRef.current) return;
    
    const rect = sliderRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.min(100, Math.max(0, (x / rect.width) * 100));
    setSliderPosition(percentage);
    const tick = Math.round(percentage / 10);
    if (tick !== lastTick.current) {
      lastTick.current = tick;
      import("@capacitor/haptics").then(({ Haptics, ImpactStyle }) => Haptics.impact({ style: ImpactStyle.Light })).catch(() => {});
    }
  };

  if (isGenerating) {
    return (
      <div className="relative aspect-square bg-muted/30 rounded-card overflow-hidden border border-hairline img-ring">
        {/* Background image (faded) */}
        {beforeImage && (
          <img 
            src={beforeImage} 
            alt="Your photo" 
            className="w-full h-full object-cover opacity-30"
          />
        )}

        {/* Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 p-6">
          {/* Animated spinner */}
          <div className="relative mb-6">
            <div className="w-20 h-20 rounded-full border-4 border-muted" />
            <div 
              className="absolute inset-0 w-20 h-20 rounded-full border-4 border-vapor border-t-transparent animate-spin"
              style={{ animationDuration: '1.5s' }}
            />
            <Loader2 className="absolute inset-0 m-auto w-8 h-8 text-vapor animate-pulse" aria-label="AI generation in progress" />
          </div>

          {/* Progress */}
          <div className="w-full max-w-xs space-y-3">
            <div className="text-center">
              <p className="text-lg font-medium text-foreground">{currentStage?.message}</p>
              <p className="text-sm text-muted-foreground mt-1">
                ~{Math.max(5, Math.round(45 - (progress * 0.45)))} seconds remaining
              </p>
            </div>

            {/* Progress bar */}
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                 className="h-full bg-vapor transition-all duration-smooth ease-out rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Rotating tips */}
          <div className="mt-8 max-w-xs text-center animate-fade-in">
            <div className="flex items-start gap-2 rounded-control border border-vapor/30 bg-surface2 p-4">
              <Lightbulb className="w-5 h-5 text-vapor flex-shrink-0 mt-0.5" />
              <p className="text-sm text-foreground">{generationTips[currentTip]}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Side-by-side consultation view
  if (beforeImage && afterImage && showComparison && sideBySide) {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {[{ src: beforeImage, label: "Before" }, { src: afterImage, label: "After · AI" }].map((p) => (
            <div key={p.label} className="relative aspect-[3/4] rounded-card overflow-hidden img-ring">
              <img src={p.src} alt={p.label} className="w-full h-full object-cover" />
              <div className="media-label absolute top-2 left-2 rounded px-2 py-1 text-xs">{p.label}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={() => setSideBySide(false)} className="flex-1 min-h-[44px] rounded-pill border border-hairline text-sm text-foreground">Slider view</button>
          <button onClick={() => setShowComparison(false)} className="flex-1 min-h-[44px] text-sm font-semibold text-brand">Hide comparison</button>
        </div>
      </div>
    );
  }

  // Show comparison slider when we have before and after
  if (beforeImage && afterImage && showComparison) {
    return (
      <div className="space-y-3">
        <div 
          ref={sliderRef}
           className="relative aspect-square rounded-card overflow-hidden border border-vapor/40 cursor-ew-resize select-none touch-none img-ring"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); handleSliderMove(e.clientX); }}
          onPointerMove={(e) => e.buttons === 1 && handleSliderMove(e.clientX)}
        >
          {/* After image (full) */}
          <img 
            src={afterImage} 
            alt="After" 
             className="absolute inset-0 w-full h-full object-cover img-ring"
          />

          {/* Before image (clipped) */}
          <div 
            className="absolute inset-0 overflow-hidden"
            style={{ width: `${sliderPosition}%` }}
          >
            <img 
              src={beforeImage} 
              alt="Before" 
              className="w-full h-full object-cover"
              style={{ 
                width: sliderRef.current?.offsetWidth || '100%',
                maxWidth: 'none'
              }}
            />
          </div>

          {/* Slider line */}
          <div 
            className="absolute top-0 bottom-0 w-1 bg-white shadow-lg"
            style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center">
              <ArrowLeftRight className="w-5 h-5 text-primary" />
            </div>
          </div>

          {/* Labels */}
          <div className="media-label absolute top-3 left-3 rounded px-2 py-1 text-xs">
            Before
          </div>
          <div className="media-label absolute top-3 right-3 rounded px-2 py-1 text-xs">
            After
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={() => setSideBySide(true)} className="flex-1 min-h-[44px] rounded-pill border border-hairline text-sm text-foreground">Side-by-side</button>
          <button onClick={() => setShowComparison(false)} className="flex-1 min-h-[44px] text-sm font-semibold text-brand">Hide comparison</button>
        </div>
      </div>
    );
  }

  // Default: show after image with comparison toggle
  return (
    <div className="space-y-3">
      <div className="relative aspect-square bg-muted/30 rounded-card overflow-hidden border border-hairline img-ring">
        {afterImage ? (
          <img 
            src={afterImage} 
            alt="Generated style" 
             className="w-full h-full object-cover img-ring"
          />
        ) : beforeImage ? (
          <img 
            src={beforeImage} 
            alt="Your photo" 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            No photo available
          </div>
        )}
      </div>

      {beforeImage && afterImage && (
        <button
          onClick={() => setShowComparison(true)}
            className="w-full py-2 text-sm font-semibold text-brand hover:underline flex items-center justify-center gap-2"
        >
          <ArrowLeftRight className="w-4 h-4" />
          Compare before/after
        </button>
      )}
    </div>
  );
};
