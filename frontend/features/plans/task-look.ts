import { BookOpen, Brain, Layers, NotebookPen, PenLine, Timer, Zap } from "lucide-react";

import type { PlanTaskKind } from "@/lib/api/types";
import { HUES, type Hue } from "@/lib/palette";

export const TASK_LOOK: Record<PlanTaskKind, { icon: typeof Zap; hue: Hue }> = {
  practice_subject: { icon: BookOpen, hue: HUES.emerald },
  practice_section: { icon: Layers, hue: HUES.violet },
  quiz: { icon: Zap, hue: HUES.sky },
  mock: { icon: Timer, hue: HUES.blue },
  mistakes: { icon: NotebookPen, hue: HUES.rose },
  memorize: { icon: Brain, hue: HUES.violet },
  essay: { icon: PenLine, hue: HUES.orange },
};
