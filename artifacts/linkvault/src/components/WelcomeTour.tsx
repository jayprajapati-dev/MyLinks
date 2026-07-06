import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Vault, X } from "lucide-react";

const TOUR_KEY = "linkvault_tour_done";

type TourStep = {
  id: string;
  target: string | null;
  title: string;
  description: string;
};

const STEPS: TourStep[] = [
  {
    id: "welcome",
    target: null,
    title: "Welcome to LinkVault",
    description: "Your personal space for saving and finding important links — organized, searchable, and always in your browser.",
  },
  {
    id: "add-link",
    target: "[data-tour='add-link-btn']",
    title: "Save a link",
    description: "Click here to save any website link with a title and optional category. Your links stay in your browser — no account needed.",
  },
  {
    id: "search",
    target: "[data-tour='search-bar']",
    title: "Find anything fast",
    description: "Search across all your links by title or category. Fuzzy matching means even typos still find the right result.",
  },
  {
    id: "categories",
    target: "[data-tour='category-filter']",
    title: "Filter by category",
    description: "Click a category chip to instantly filter your links. Categories are created automatically as you add links.",
  },
  {
    id: "export",
    target: "[data-tour='export-import']",
    title: "Back up your links",
    description: "Export your links as a JSON file anytime. Links only live in your browser, so back them up before clearing your cache.",
  },
];

function useElementRect(selector: string | null, step: number): DOMRect | null {
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (!selector) { setRect(null); return; }
    const el = document.querySelector(selector);
    if (!el) { setRect(null); return; }
    const r = el.getBoundingClientRect();
    setRect(r);
  }, [selector, step]);

  return rect;
}

interface OverlayProps {
  rect: DOMRect;
  padding?: number;
}

function SpotlightOverlay({ rect, padding = 8 }: OverlayProps) {
  const top = rect.top - padding;
  const left = rect.left - padding;
  const width = rect.width + padding * 2;
  const height = rect.height + padding * 2;

  return (
    <div className="fixed inset-0 z-[9998] pointer-events-none">
      <svg className="absolute inset-0 w-full h-full">
        <defs>
          <mask id="spotlight-mask">
            <rect width="100%" height="100%" fill="white" />
            <rect
              x={left}
              y={top}
              width={width}
              height={height}
              rx={10}
              fill="black"
            />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(0,0,0,0.55)"
          mask="url(#spotlight-mask)"
        />
        <rect
          x={left - 2}
          y={top - 2}
          width={width + 4}
          height={height + 4}
          rx={11}
          fill="none"
          stroke="hsl(45 29% 80%)"
          strokeWidth="2"
          strokeDasharray="6 3"
          opacity="0.8"
        />
      </svg>
    </div>
  );
}

interface TooltipBoxProps {
  step: TourStep;
  stepIndex: number;
  total: number;
  rect: DOMRect | null;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
  isFirst: boolean;
  isLast: boolean;
}

function TooltipBox({ step, stepIndex, total, rect, onNext, onPrev, onSkip, isFirst, isLast }: TooltipBoxProps) {
  const BOX_WIDTH = 280;
  const BOX_HEIGHT_EST = 160;

  let style: React.CSSProperties = {};
  if (rect) {
    const vh = window.innerHeight;
    const vw = window.innerWidth;

    let top = rect.bottom + 16;
    let left = rect.left + rect.width / 2 - BOX_WIDTH / 2;

    if (top + BOX_HEIGHT_EST > vh - 20) top = rect.top - BOX_HEIGHT_EST - 16;
    if (left < 16) left = 16;
    if (left + BOX_WIDTH > vw - 16) left = vw - BOX_WIDTH - 16;

    style = { position: "fixed", top, left, zIndex: 9999 };
  } else {
    style = {
      position: "fixed",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      zIndex: 9999,
    };
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: 8 }}
      transition={{ duration: 0.18 }}
      style={style}
      className="w-[280px] bg-card border border-border rounded-2xl shadow-xl p-5 pointer-events-auto"
      data-testid="tour-tooltip"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
            <Vault className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <span className="text-xs text-muted-foreground font-medium">
            {stepIndex + 1} / {total}
          </span>
        </div>
        <button
          onClick={onSkip}
          className="text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-tour-skip"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <h3 className="font-semibold text-foreground text-sm mb-1">{step.title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed mb-4">{step.description}</p>

      <div className="flex gap-2">
        {!isFirst && (
          <Button size="sm" variant="outline" onClick={onPrev} className="flex-1 text-xs" data-testid="button-tour-prev">
            Back
          </Button>
        )}
        <Button
          size="sm"
          onClick={isLast ? onSkip : onNext}
          className="flex-1 text-xs"
          data-testid="button-tour-next"
        >
          {isLast ? "Done" : "Next"}
        </Button>
      </div>

      <div className="flex gap-1 justify-center mt-3">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`h-1 rounded-full transition-all ${
              i === stepIndex ? "w-4 bg-primary" : "w-1.5 bg-muted"
            }`}
          />
        ))}
      </div>
    </motion.div>
  );
}

export default function WelcomeTour() {
  const [stepIndex, setStepIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const done = localStorage.getItem(TOUR_KEY);
    if (!done) {
      const timer = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  const step = STEPS[stepIndex];
  const rect = useElementRect(visible ? step.target : null, stepIndex);

  const handleSkip = () => {
    setVisible(false);
    localStorage.setItem(TOUR_KEY, "1");
    toast.success("You're all set! Click the ? icon to replay the tour anytime.");
  };

  const handleNext = () => {
    if (stepIndex < STEPS.length - 1) setStepIndex(s => s + 1);
  };

  const handlePrev = () => {
    if (stepIndex > 0) setStepIndex(s => s - 1);
  };

  if (!visible) return null;

  return (
    <>
      <div className="fixed inset-0 z-[9997] pointer-events-auto" onClick={handleSkip} />

      {rect && (
        <SpotlightOverlay rect={rect} />
      )}

      {!rect && visible && (
        <div className="fixed inset-0 z-[9998] bg-black/50 pointer-events-none" />
      )}

      <AnimatePresence mode="wait">
        <TooltipBox
          key={stepIndex}
          step={step}
          stepIndex={stepIndex}
          total={STEPS.length}
          rect={rect}
          onNext={handleNext}
          onPrev={handlePrev}
          onSkip={handleSkip}
          isFirst={stepIndex === 0}
          isLast={stepIndex === STEPS.length - 1}
        />
      </AnimatePresence>
    </>
  );
}
