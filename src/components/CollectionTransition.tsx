import { AnimatePresence, motion } from 'framer-motion';
import { EDITORIAL_EASE } from './motion/MotionPrimitives';

export interface CollectionTransitionRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface CollectionTransitionState {
  image?: string;
  title: string;
  indexLabel: string;
  sourceRect?: CollectionTransitionRect | null;
}

interface CollectionTransitionProps {
  active: CollectionTransitionState | null;
}

/**
 * Shared-element-style gallery-to-collection transition.
 * Expands smoothly from the clicked photograph's bounding box to fill the viewport,
 * revealing the destination collection header without ever flashing a blank screen.
 */
export function CollectionTransition({ active }: CollectionTransitionProps) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key={`col-trans-${active.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[95] overflow-hidden bg-[#141412]/88"
        >
          <motion.div
            initial={
              active.sourceRect
                ? {
                    top: active.sourceRect.top,
                    left: active.sourceRect.left,
                    width: active.sourceRect.width,
                    height: active.sourceRect.height,
                  }
                : {
                    top: '8%',
                    left: '12%',
                    width: '76%',
                    height: '84%',
                  }
            }
            animate={{
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
            }}
            transition={{ duration: 0.56, ease: EDITORIAL_EASE }}
            className="fixed overflow-hidden bg-[#141412]"
          >
            {active.image && (
              <motion.img
                src={active.image}
                alt=""
                initial={{ scale: 1.06 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.64, ease: EDITORIAL_EASE }}
                className="h-full w-full object-cover object-[50%_20%]"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#141412]/70 via-[#141412]/25 to-[#141412]/40" />
          </motion.div>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-[#FBF9F4]">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.14, ease: EDITORIAL_EASE }}
              className="font-sans text-[11px] font-medium tracking-[0.2em] uppercase text-[#FBF9F4]/80"
            >
              {active.indexLabel}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: 0.18, ease: EDITORIAL_EASE }}
              className="mt-2 font-display text-[clamp(3rem,8vw,6.8rem)] leading-[0.94] text-[#FBF9F4]"
            >
              {active.title}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
