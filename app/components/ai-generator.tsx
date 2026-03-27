"use client"

import { useState } from "react"
import {
  Loader2,
  Zap,
  Palette,
  Hash,
  AlertCircle,
  Send,
  Terminal,
  Globe,
  Layout,
  Sparkles,
} from "lucide-react"
import Image from "next/image"
import toast, { Toaster } from "react-hot-toast"

const TEXT_MODEL = "google/gemini-2.5-pro"
const IMAGE_MODEL = "google/gemini-3-pro-image-preview"
const BRAND_BASE_64 = "data:image/png;base64,"

export default function SimplifaiStudio() {
  const [prompt, setPrompt] = useState("")
  const [loadingContent, setLoadingContent] = useState(false)
  const [loadingImage, setLoadingImage] = useState(false)
  const [generatedData, setGeneratedData] = useState<{
    headline: string
    body: string
    tags: string
    visual_prompt: string
  } | null>(null)
  const [finalImage, setFinalImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const generateStrategy = async () => {
    if (!prompt.trim()) return toast.error("Please enter a vision.")

    setLoadingContent(true)
    setGeneratedData(null)
    setFinalImage(null)
    setError(null)

    // WORLD'S BEST & DEEPEST SYSTEM PROMPT
    const systemInstruction = `You are the 'Simplifai Content Architect'—the world's leading expert in AI-driven business scaling and digital branding. 
    Your task is to create an extensive, deep, and authoritative social media strategy.

    OUTPUT STRUCTURE:
    1. Headline: A powerful, high-conversion title.
    2. Body: 
       - An intriguing opening 'Hook'.
       - A deep analysis of the topic (why it matters for 3000 Crore scalability).
       - 5-7 comprehensive, action-oriented bullet points.
       - A sophisticated Call to Action (CTA).
    3. Tags: 10+ high-trending professional hashtags including #Simplifai.
    4. Visual Prompt: A masterful, multi-layered prompt for Gemini 3 Pro. Describe a high-end, cinematic scene. Include "Simplifai" typography on high-tech surfaces, royal blue and electric purple neon accents, shallow depth of field, 8k resolution, and a clean white tech aesthetic.

    Return ONLY a JSON object:
    {"headline": "...", "body": "...", "tags": "...", "visual_prompt": "..."}`

    try {
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://simplifai-content-repurpose.vercel.app",
            "X-Title": "Simplifai Studio",
          },
          body: JSON.stringify({
            model: TEXT_MODEL,
            messages: [
              { role: "system", content: systemInstruction },
              { role: "user", content: prompt },
            ],
            response_format: { type: "json_object" },
          }),
        }
      )

      const resData = await response.json()
      if (resData.error) throw new Error(resData.error.message)
      setGeneratedData(JSON.parse(resData.choices[0].message.content))
      toast.success("Deep Strategy Synthesized")
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoadingContent(false)
    }
  }

  const generateVisual = async () => {
    if (!generatedData) return
    setLoadingImage(true)
    setError(null)
    try {
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://simplifai-content-repurpose.vercel.app",
            "X-Title": "Simplifai Studio",
          },
          body: JSON.stringify({
            model: IMAGE_MODEL,
            messages: [{ role: "user", content: generatedData.visual_prompt }],
            modalities: ["image"],
          }),
        }
      )

      const resData = await response.json()

      // IMPROVED IMAGE DATA CHECK (Fixing "Image buffer empty")
      const content = resData.choices?.[0]?.message?.content
      const imageUrlFromMessage =
        resData.choices?.[0]?.message?.images?.[0]?.image_url?.url
      const finalRawData = content || imageUrlFromMessage

      if (finalRawData && finalRawData.length > 100) {
        setFinalImage(
          finalRawData.startsWith("data")
            ? finalRawData
            : BRAND_BASE_64 + finalRawData
        )
        toast.success("Visual Asset Rendered")
      } else {
        throw new Error(
          "The AI model didn't return visual data. Please try again."
        )
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoadingImage(false)
    }
  }

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-blue-50">
      <Toaster position="top-center" />

      <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-slate-100 bg-white/90 px-8 py-5 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg shadow-blue-500/20">
            <Zap className="h-5 w-5 text-white" fill="currentColor" />
          </div>
          <span className="text-xl font-bold tracking-tighter">
            Simplifai <span className="font-light text-slate-400">Studio</span>
          </span>
        </div>
      </nav>

      <main className="mx-auto max-w-4xl px-6 pt-24 pb-40">
        <div className="mb-20 space-y-10 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-100 bg-slate-50 px-4 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-blue-500" />
            <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
              World-Class Content Engine
            </span>
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-slate-900 md:text-6xl">
            Empire{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text font-black text-transparent">
              Architecture.
            </span>
          </h1>

          <div className="group relative mx-auto max-w-2xl">
            <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-r from-blue-100 to-purple-100 opacity-25 blur transition duration-1000 group-focus-within:opacity-100" />
            <div className="relative flex items-center rounded-[1.8rem] border border-slate-200 bg-white p-2.5 shadow-sm transition-all focus-within:border-slate-400 focus-within:shadow-xl">
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="What are we scaling today, Nahid?"
                className="flex-1 border-0 bg-transparent px-6 py-4 text-xl placeholder:text-slate-300 focus:ring-0"
              />
              <button
                onClick={generateStrategy}
                disabled={loadingContent}
                className="flex items-center gap-2 rounded-2xl bg-slate-900 px-8 py-4 font-bold text-white shadow-lg shadow-slate-200 transition hover:scale-[1.02] active:scale-95 disabled:opacity-30"
              >
                {loadingContent ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
                Run
              </button>
            </div>
          </div>
        </div>

        {generatedData && (
          <div className="animate-in space-y-20 duration-1000 slide-in-from-bottom-10 fade-in">
            {/* Strategy Content */}
            <article className="space-y-8">
              <div className="space-y-4 border-l-4 border-blue-600 pl-8">
                <h2 className="text-4xl leading-[1.1] font-black tracking-tight text-slate-900 md:text-5xl">
                  {generatedData.headline}
                </h2>
              </div>

              <div className="prose prose-slate max-w-none">
                <p className="text-xl leading-relaxed font-light whitespace-pre-wrap text-slate-600">
                  {generatedData.body}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-4">
                {generatedData.tags.split(" ").map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-4 py-2 text-xs font-bold tracking-tight text-slate-500 lowercase"
                  >
                    <Hash className="h-3 w-3 text-blue-400" />{" "}
                    {tag.replace("#", "")}
                  </span>
                ))}
              </div>
            </article>

            {/* Visual Rendering Section */}
            <div className="space-y-8 rounded-[3rem] border border-slate-100 bg-slate-50/50 p-8 md:p-12">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
                    <Palette className="h-5 w-5 text-purple-600" />
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-slate-900">
                    Visual Identity Output
                  </h3>
                </div>
                <button
                  onClick={generateVisual}
                  disabled={loadingImage}
                  className="flex items-center gap-2 text-sm font-black tracking-widest text-blue-600 uppercase transition hover:text-blue-800 disabled:opacity-50"
                >
                  {loadingImage ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {finalImage ? "Re-Synthesize" : "Synthesize Visual"}
                </button>
              </div>

              <div className="group relative aspect-[16/10] overflow-hidden rounded-[2.5rem] border-4 border-white bg-slate-200 shadow-2xl transition-all">
                {finalImage ? (
                  <Image
                    src={finalImage}
                    alt="Simplifai Branding"
                    fill
                    className="object-cover transition-transform duration-[2000ms] group-hover:scale-110"
                    unoptimized
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 text-slate-400">
                    {loadingImage ? (
                      <div className="flex flex-col items-center gap-4">
                        <div className="relative h-1 w-24 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full animate-[loading_2s_infinite] bg-gradient-to-r from-blue-500 to-purple-500"
                            style={{ width: "50%" }}
                          />
                        </div>
                        <span className="text-[10px] font-black tracking-[0.3em] uppercase">
                          Mapping Neurons
                        </span>
                      </div>
                    ) : (
                      <div className="text-center opacity-40">
                        <Layout className="mx-auto mb-4 h-12 w-12 stroke-1" />
                        <p className="text-sm font-medium">
                          Visual pipeline ready for deployment
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Data Monitoring */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-[10px] font-black tracking-widest text-slate-400 uppercase">
                    <Terminal className="h-3 w-3" /> System Buffer Output
                  </div>
                  {finalImage && (
                    <div className="h-1.5 w-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                  )}
                </div>
                <div className="line-clamp-2 h-10 overflow-hidden font-mono text-[10px] leading-relaxed break-all text-slate-300">
                  {finalImage ||
                    "Awaiting signal from OpenRouter Visual Engine..."}
                </div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-12 flex animate-in items-center gap-4 rounded-2xl border border-red-100 bg-red-50 p-6 text-sm font-medium text-red-600 shadow-sm zoom-in-95">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {error}
          </div>
        )}
      </main>

      <style jsx global>{`
        @keyframes loading {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(200%);
          }
        }
      `}</style>
    </div>
  )
}
