import { useState } from 'react'
import { DemoSection } from '@/components/ui/DemoSection'
import { TextEffect } from '@/components/original/text-effect'
import { TextMorph } from '@/components/original/text-morph'
import { TextShimmer } from '@/components/original/text-shimmer'
import { TextScramble } from '@/components/original/text-scramble'
import { TextRoll } from '@/components/original/text-roll'
import { TextLoop } from '@/components/original/text-loop'
import { TextShimmerWave } from '@/components/original/text-shimmer-wave'
import { AnimatedNumber } from '@/components/original/animated-number'
import { SlidingNumber } from '@/components/original/sliding-number'
import {
  MorphingDialog,
  MorphingDialogTrigger,
  MorphingDialogContent,
  MorphingDialogTitle,
  MorphingDialogImage,
  MorphingDialogSubtitle,
  MorphingDialogClose,
  MorphingDialogDescription,
  MorphingDialogContainer,
} from '@/components/original/morphing-dialog'
import { BorderTrail } from '@/components/original/border-trail'
import { PlusIcon, XIcon } from 'lucide-react'

const morphWords = ['Continue', 'Confirm', 'Done', 'Submit']
const loopWords = ['innovative', 'powerful', 'beautiful', 'seamless', 'modern']

export default function OriginalPage() {
  const [effectTrigger, setEffectTrigger] = useState(true)
  const [effectPreset, setEffectPreset] = useState<'blur' | 'fade-in-blur' | 'scale' | 'fade' | 'slide'>('fade-in-blur')
  const [effectPer, setEffectPer] = useState<'word' | 'char' | 'line'>('word')

  const [morphIndex, setMorphIndex] = useState(0)
  const [morphInputText, setMorphInputText] = useState('Motion Primitives')

  const [scrambleTrigger, setScrambleTrigger] = useState(true)

  const [rollKey, setRollKey] = useState(0)

  const [animatedNum, setAnimatedNum] = useState(1000)
  const [slidingNum, setSlidingNum] = useState(42)

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">Original Components</h1>
      <p className="mb-12 text-zinc-400">Using motion-primitives directly with framer-motion</p>

      {/* TextEffect */}
      <DemoSection title="TextEffect" description="Per word/char/line animations with presets">
        <div className="mb-4 flex flex-wrap gap-2">
          {(['blur', 'fade-in-blur', 'scale', 'fade', 'slide'] as const).map((p) => (
            <button
              key={p}
              onClick={() => { setEffectPreset(p); setEffectTrigger(false); setTimeout(() => setEffectTrigger(true), 50) }}
              className={`rounded px-3 py-1 text-xs transition ${effectPreset === p ? 'bg-white text-black' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}
            >
              {p}
            </button>
          ))}
        </div>
        <div className="mb-4 flex gap-2">
          {(['word', 'char', 'line'] as const).map((p) => (
            <button
              key={p}
              onClick={() => { setEffectPer(p); setEffectTrigger(false); setTimeout(() => setEffectTrigger(true), 50) }}
              className={`rounded px-3 py-1 text-xs transition ${effectPer === p ? 'bg-white text-black' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}
            >
              per {p}
            </button>
          ))}
        </div>
        <div className="min-h-[3rem]">
          <TextEffect per={effectPer} preset={effectPreset} trigger={effectTrigger}>
            The quick brown fox jumps over the lazy dog
          </TextEffect>
        </div>
        <button
          onClick={() => { setEffectTrigger(false); setTimeout(() => setEffectTrigger(true), 50) }}
          className="mt-4 rounded bg-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-700"
        >
          Replay
        </button>
      </DemoSection>

      {/* TextMorph */}
      <DemoSection title="TextMorph" description="Morphs shared letters between words for fluid transitions">
        <div className="flex items-center gap-6">
          <div className="min-w-[200px] text-2xl font-semibold">
            <TextMorph>{morphWords[morphIndex]}</TextMorph>
          </div>
          <button
            onClick={() => setMorphIndex((i) => (i + 1) % morphWords.length)}
            className="rounded bg-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-700"
          >
            Next Word
          </button>
        </div>
        <div className="mt-6 pt-6 border-t border-zinc-800">
          <div className="min-h-[4rem] mb-4">
            <TextMorph className="text-4xl font-medium">{morphInputText}</TextMorph>
          </div>
          <input
            type="text"
            value={morphInputText}
            onChange={(e) => setMorphInputText(e.target.value)}
            placeholder="Type your text here"
            className="w-full rounded bg-zinc-800 px-4 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:ring-1 focus:ring-zinc-600"
          />
        </div>
      </DemoSection>

      {/* TextShimmer */}
      <DemoSection title="TextShimmer" description="Shimmer gradient effect on text">
        <div className="space-y-4">
          <div>
            <TextShimmer className="text-xl font-medium" duration={2}>
              Shimmer with default settings
            </TextShimmer>
          </div>
          <div>
            <TextShimmer className="text-xl font-medium" duration={3} spread={4}>
              Shimmer with longer duration and wider spread
            </TextShimmer>
          </div>
        </div>
      </DemoSection>

      {/* TextScramble */}
      <DemoSection title="TextScramble" description="Cryptographic character cycling before settling">
        <div className="space-y-4">
          <TextScramble className="text-xl font-mono" trigger={scrambleTrigger}>
            The quick brown fox
          </TextScramble>
          <button
            onClick={() => { setScrambleTrigger(false); setTimeout(() => setScrambleTrigger(true), 50) }}
            className="rounded bg-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-700"
          >
            Scramble Again
          </button>
        </div>
      </DemoSection>

      {/* TextRoll */}
      <DemoSection title="TextRoll" description="Per-character 3D rotation animation">
        <div className="text-2xl font-semibold" key={rollKey}>
          <TextRoll>Hello World</TextRoll>
        </div>
        <button
          onClick={() => setRollKey((k) => k + 1)}
          className="mt-4 rounded bg-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-700"
        >
          Replay
        </button>
      </DemoSection>

      {/* TextLoop */}
      <DemoSection title="TextLoop" description="Rotating text cycling through children">
        <p className="text-xl">
          Build{' '}
          <TextLoop className="text-blue-400 font-semibold" interval={2}>
            {loopWords.map((word) => (
              <span key={word}>{word}</span>
            ))}
          </TextLoop>{' '}
          websites
        </p>
      </DemoSection>

      {/* TextShimmerWave */}
      <DemoSection title="TextShimmerWave" description="Wave shimmer with 3D transforms per character">
        <div className="space-y-6">
          <div>
            <TextShimmerWave className="text-xl font-medium" duration={1}>
              Shimmer wave effect
            </TextShimmerWave>
          </div>
          <div>
            <TextShimmerWave className="text-xl font-medium" duration={1.5} zDistance={20} rotateYDistance={20}>
              Custom wave settings
            </TextShimmerWave>
          </div>
        </div>
      </DemoSection>

      {/* AnimatedNumber */}
      <DemoSection title="AnimatedNumber" description="Smooth number transitions with spring physics">
        <div className="flex items-center gap-6">
          <AnimatedNumber
            value={animatedNum}
            className="text-4xl font-bold tabular-nums"
            springOptions={{ stiffness: 200, damping: 20, mass: 0.5 }}
          />
          <div className="flex gap-2">
            <button
              onClick={() => setAnimatedNum((n) => n - 100)}
              className="rounded bg-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-700"
            >
              -100
            </button>
            <button
              onClick={() => setAnimatedNum((n) => n + 100)}
              className="rounded bg-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-700"
            >
              +100
            </button>
          </div>
        </div>
      </DemoSection>

      {/* SlidingNumber */}
      <DemoSection title="SlidingNumber" description="Digit-by-digit sliding animation">
        <div className="flex items-center gap-6">
          <div className="text-4xl font-bold">
            <SlidingNumber value={slidingNum} />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setSlidingNum((n) => n - 1)}
              className="rounded bg-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-700"
            >
              -1
            </button>
            <button
              onClick={() => setSlidingNum((n) => n + 1)}
              className="rounded bg-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-700"
            >
              +1
            </button>
            <button
              onClick={() => setSlidingNum(Math.floor(Math.random() * 10000))}
              className="rounded bg-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-700"
            >
              Random
            </button>
          </div>
        </div>
      </DemoSection>

      {/* MorphingDialog - Product Card */}
      <DemoSection title="MorphingDialog — Product Card" description="Card morphs into detailed product view">
        <MorphingDialog
          transition={{
            type: 'spring',
            bounce: 0.05,
            duration: 0.25,
          }}
        >
          <MorphingDialogTrigger
            style={{ borderRadius: '12px' }}
            className="flex max-w-[270px] flex-col overflow-hidden border border-zinc-50/10 bg-zinc-900"
          >
            <MorphingDialogImage
              src="https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&h=300&fit=crop"
              alt="A desk lamp designed by Edouard Wilfrid Buquet in 1925"
              className="h-48 w-full object-cover"
            />
            <div className="flex grow flex-row items-end justify-between px-3 py-2">
              <div>
                <MorphingDialogTitle className="text-zinc-50">EB27</MorphingDialogTitle>
                <MorphingDialogSubtitle className="text-zinc-400">Edouard Wilfrid Buquet</MorphingDialogSubtitle>
              </div>
              <button
                type="button"
                className="relative ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-zinc-50/10 bg-zinc-900 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-50"
                aria-label="Open dialog"
              >
                <PlusIcon size={12} />
              </button>
            </div>
          </MorphingDialogTrigger>
          <MorphingDialogContainer>
            <MorphingDialogContent
              style={{ borderRadius: '24px' }}
              className="pointer-events-auto relative flex h-auto w-full flex-col overflow-hidden border border-zinc-50/10 bg-zinc-900 sm:w-[500px]"
            >
              <MorphingDialogImage
                src="https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&h=600&fit=crop"
                alt="A desk lamp designed by Edouard Wilfrid Buquet in 1925"
                className="h-full w-full"
              />
              <div className="p-6">
                <MorphingDialogTitle className="text-2xl text-zinc-50">EB27</MorphingDialogTitle>
                <MorphingDialogSubtitle className="text-zinc-400">Edouard Wilfrid Buquet</MorphingDialogSubtitle>
                <MorphingDialogDescription
                  disableLayoutAnimation
                  variants={{
                    initial: { opacity: 0, scale: 0.8, y: 100 },
                    animate: { opacity: 1, scale: 1, y: 0 },
                    exit: { opacity: 0, scale: 0.8, y: 100 },
                  }}
                >
                  <p className="mt-2 text-zinc-500">
                    Little is known about the life of Edouard-Wilfrid Buquet. He was born in France in 1866.
                  </p>
                  <p className="text-zinc-500">
                    Research in the 1970s revealed he designed the "EB 27" double-arm desk lamp in 1925, handcrafting it from nickel-plated brass and aluminum.
                  </p>
                </MorphingDialogDescription>
              </div>
              <MorphingDialogClose className="text-zinc-50" />
            </MorphingDialogContent>
          </MorphingDialogContainer>
        </MorphingDialog>
      </DemoSection>

      {/* MorphingDialog - Book List Item */}
      <DemoSection title="MorphingDialog — Book List" description="Compact list item morphs into detailed book view">
        <MorphingDialog
          transition={{
            type: 'spring',
            stiffness: 200,
            damping: 24,
          }}
        >
          <MorphingDialogTrigger
            style={{ borderRadius: '4px' }}
            className="border border-zinc-50/10 bg-zinc-900"
          >
            <div className="flex items-center space-x-3 p-3">
              <MorphingDialogImage
                src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200&h=300&fit=crop"
                alt="Book cover"
                className="h-8 w-8 object-cover object-top"
                style={{ borderRadius: '4px' }}
              />
              <div className="flex flex-col items-start justify-center space-y-0">
                <MorphingDialogTitle className="text-[10px] font-medium text-zinc-50 sm:text-xs">
                  The Art of Doing Science and Engineering
                </MorphingDialogTitle>
                <MorphingDialogSubtitle className="text-[10px] text-zinc-400 sm:text-xs">
                  Richard Hamming
                </MorphingDialogSubtitle>
              </div>
            </div>
          </MorphingDialogTrigger>
          <MorphingDialogContainer>
            <MorphingDialogContent
              style={{ borderRadius: '12px' }}
              className="relative h-auto w-[500px] border border-zinc-50/10 bg-zinc-900"
            >
              <div className="h-[90vh] overflow-y-auto">
                <div className="relative p-6">
                  <div className="flex justify-center py-10">
                    <MorphingDialogImage
                      src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop"
                      alt="Book cover"
                      className="h-auto w-[200px]"
                    />
                  </div>
                  <div>
                    <MorphingDialogTitle className="text-zinc-50">
                      The Art of Doing Science and Engineering
                    </MorphingDialogTitle>
                    <MorphingDialogSubtitle className="font-light text-zinc-400">
                      Richard Hamming
                    </MorphingDialogSubtitle>
                    <div className="mt-4 text-sm text-zinc-300">
                      <p>
                        First published in 1997, this book reflects Hamming&apos;s unique style of thinking about the practice of science and engineering.
                      </p>
                      <p className="mt-2">
                        Drawing on his extensive experience at Bell Labs and Naval Postgraduate School, Hamming shares insights on creativity, problem-solving, and the art of doing great work in technical fields.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <MorphingDialogClose className="text-zinc-500" />
            </MorphingDialogContent>
          </MorphingDialogContainer>
        </MorphingDialog>
      </DemoSection>

      {/* MorphingDialog - Image Lightbox */}
      <DemoSection title="MorphingDialog — Image Lightbox" description="Image thumbnail morphs into fullscreen lightbox">
        <MorphingDialog
          transition={{
            duration: 0.3,
            ease: 'easeInOut',
          }}
        >
          <MorphingDialogTrigger>
            <MorphingDialogImage
              src="https://images.unsplash.com/photo-1505761671935-60b3a7427bad?w=600&h=400&fit=crop"
              alt="London street scene"
              className="max-w-xs rounded-[4px]"
            />
          </MorphingDialogTrigger>
          <MorphingDialogContainer>
            <MorphingDialogContent className="relative">
              <MorphingDialogImage
                src="https://images.unsplash.com/photo-1505761671935-60b3a7427bad?w=1200&h=800&fit=crop"
                alt="London street scene"
                className="h-auto w-full max-w-[90vw] rounded-[4px] object-cover lg:h-[90vh]"
              />
            </MorphingDialogContent>
            <MorphingDialogClose
              className="fixed right-6 top-6 h-fit w-fit rounded-full bg-white p-1"
              variants={{
                initial: { opacity: 0 },
                animate: {
                  opacity: 1,
                  transition: { delay: 0.3, duration: 0.1 },
                },
                exit: { opacity: 0, transition: { duration: 0 } },
              }}
            >
              <XIcon className="h-5 w-5 text-zinc-500" />
            </MorphingDialogClose>
          </MorphingDialogContainer>
        </MorphingDialog>
      </DemoSection>
      {/* BorderTrail */}
      <DemoSection title="BorderTrail" description="Animated trail that follows the border of a container">
        <div className="flex flex-wrap gap-6">
          <div className="relative rounded-xl bg-zinc-900 px-6 py-4">
            <BorderTrail
              className="bg-linear-to-l from-blue-200 via-blue-500 to-blue-200"
              size={60}
              transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
            />
            <span className="text-sm text-zinc-300">Default trail</span>
          </div>
          <div className="relative rounded-full bg-zinc-900 px-6 py-4">
            <BorderTrail
              className="bg-linear-to-l from-green-200 via-green-500 to-green-200"
              size={40}
              transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
            />
            <span className="text-sm text-zinc-300">Pill shape</span>
          </div>
          <div className="relative rounded-md bg-zinc-900 px-6 py-4">
            <BorderTrail
              className="bg-linear-to-l from-purple-200 via-purple-500 to-purple-200"
              size={80}
              transition={{ repeat: Infinity, duration: 6, ease: 'linear' }}
            />
            <span className="text-sm text-zinc-300">Slower &amp; larger</span>
          </div>
        </div>
      </DemoSection>
    </div>
  )
}
