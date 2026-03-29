"use client"

import { useState, useEffect } from "react"
import {
  Loader2,
  Zap,
  Palette,
  Hash,
  Send,
  Sparkles,
  History,
  Trash2,
  X,
  Save,
  Download,
  ChevronRight,
} from "lucide-react"
import Image from "next/image"
import toast, { Toaster } from "react-hot-toast"

const TEXT_MODEL = "google/gemini-2.5-pro"
const IMAGE_MODEL = "google/gemini-3-pro-image-preview"

export default function SimplifaiStudio() {
  const [prompt, setPrompt] = useState("")
  const [loadingContent, setLoadingContent] = useState(false)
  const [loadingImage, setLoadingImage] = useState(false)
  const [generatedData, setGeneratedData] = useState<any>(null)
  const [finalImage, setFinalImage] = useState<string | null>(null)
  const [history, setHistory] = useState<any[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem("simplifai_history")
    if (saved) setHistory(JSON.parse(saved))
  }, [])

  const saveToHistory = (data: any, img: string | null) => {
    let updatedHistory
    if (editingId) {
      updatedHistory = history.map((item) =>
        item.id === editingId
          ? { ...data, image: img || item.image, id: editingId }
          : item
      )
      toast.success("Archive Updated")
    } else {
      const newItem = { ...data, image: img, id: Date.now() }
      updatedHistory = [newItem, ...history]
      toast.success("Saved to Vault")
    }
    setHistory(updatedHistory)
    localStorage.setItem("simplifai_history", JSON.stringify(updatedHistory))
  }

  const deleteFromHistory = (e: React.MouseEvent, id: number) => {
    e.stopPropagation()
    const updated = history.filter((item) => item.id !== id)
    setHistory(updated)
    localStorage.setItem("simplifai_history", JSON.stringify(updated))
    if (editingId === id) resetEditor()
    toast.error("Removed from Archive")
  }

  const loadFromHistory = (item: any) => {
    setGeneratedData({
      headline: item.headline,
      body: item.body,
      tags: item.tags,
      visual_prompt: item.visual_prompt,
    })
    setFinalImage(item.image)
    setEditingId(item.id)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const resetEditor = () => {
    setGeneratedData(null)
    setFinalImage(null)
    setEditingId(null)
    setPrompt("")
  }

  const downloadImage = () => {
    if (!finalImage) return
    const link = document.createElement("a")
    link.href = finalImage
    link.download = `Simplifai_${Date.now()}.png`
    link.click()
  }

  const generateStrategy = async () => {
    if (!prompt.trim()) return toast.error("Enter a vision first.")
    setLoadingContent(true)
    setEditingId(null)

    try {
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: TEXT_MODEL,
            messages: [
              {
                role: "system",
                content:
                  'You are a Digital Brand Architect. Create deep social media strategy. NO markdown symbols (##, **, lists). JSON ONLY: {"headline": "...", "body": "...", "tags": "...", "visual_prompt": "..."}',
              },
              { role: "user", content: prompt },
            ],
            response_format: { type: "json_object" },
          }),
        }
      )
      const resData = await response.json()
      setGeneratedData(JSON.parse(resData.choices[0].message.content))
      setFinalImage(null)
    } catch (err) {
      toast.error("Sync Failed")
    } finally {
      setLoadingContent(false)
    }
  }

  const generateVisual = async () => {
    if (!generatedData) return
    setLoadingImage(true)
    try {
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: IMAGE_MODEL,
            messages: [{ role: "user", content: generatedData.visual_prompt }],
            modalities: ["image"],
          }),
        }
      )
      const resData = await response.json()
      const imgUrl =
        resData.choices?.[0]?.message?.content ||
        resData.choices?.[0]?.message?.images?.[0]?.image_url?.url
      if (imgUrl) setFinalImage(imgUrl)
    } catch (err) {
      toast.error("Visual Failed")
    } finally {
      setLoadingImage(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFDFD] text-slate-900">
      <Toaster />

      {/* Navbar */}
      <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-slate-100 bg-white px-10 py-5">
        <div className="flex items-center gap-2">
          <div className="rounded-xl bg-blue-600 p-2 text-white shadow-lg shadow-blue-200">
            <Zap size={18} fill="currentColor" />
          </div>
          <h1 className="text-xl font-black tracking-tighter uppercase italic">
            Empire.OS
          </h1>
        </div>
        {generatedData && (
          <button
            onClick={resetEditor}
            className="flex items-center gap-2 text-[10px] font-black tracking-widest text-slate-400 uppercase transition-all hover:text-red-500"
          >
            <X size={14} /> Reset Studio
          </button>
        )}
      </nav>

      <div className="flex flex-1">
        {/* Main Content Area (Scrollable) */}
        <main className="flex-1 overflow-y-auto bg-white">
          <div className="mx-auto max-w-3xl space-y-16 px-10 py-20">
            {/* Input Engine */}
            <div className="space-y-6">
              {!generatedData && (
                <div className="animate-in space-y-2 duration-700 fade-in">
                  <span className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
                    Architecture Engine v4.0
                  </span>
                  <h2 className="text-6xl leading-[0.9] font-black tracking-tight text-slate-950">
                    Scale Your <br /> Vision.
                  </h2>
                </div>
              )}
              <div className="group relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the empire you want to build..."
                  className="min-h-[120px] w-full resize-none rounded-[2.5rem] border-none bg-slate-50 p-8 text-2xl font-medium transition-all placeholder:text-slate-300 focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  onClick={generateStrategy}
                  disabled={loadingContent}
                  className="absolute right-4 bottom-4 rounded-[1.8rem] bg-slate-950 p-5 text-white shadow-xl transition-all hover:scale-105 disabled:opacity-20"
                >
                  {loadingContent ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Send size={22} />
                  )}
                </button>
              </div>
            </div>

            {/* Generated Full View */}
            {generatedData && (
              <div className="animate-in space-y-16 pb-40 duration-700 fade-in slide-in-from-bottom-8">
                {/* Text Section */}
                <div className="space-y-8">
                  <textarea
                    value={generatedData.headline}
                    onChange={(e) =>
                      setGeneratedData({
                        ...generatedData,
                        headline: e.target.value,
                      })
                    }
                    className="h-auto w-full resize-none border-none bg-transparent p-0 text-5xl leading-[1.1] font-black text-slate-900 focus:ring-0"
                    rows={2}
                  />
                  <textarea
                    value={generatedData.body}
                    onChange={(e) =>
                      setGeneratedData({
                        ...generatedData,
                        body: e.target.value,
                      })
                    }
                    className="min-h-[400px] w-full resize-none border-none bg-transparent p-0 text-xl leading-relaxed font-medium text-slate-600 focus:ring-0"
                  />
                  <div className="flex flex-wrap gap-3 text-lg font-bold text-blue-600 italic">
                    {generatedData.tags}
                  </div>
                </div>

                {/* Image Section */}
                <div className="space-y-8 border-t border-slate-100 pt-16">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black tracking-[0.3em] text-slate-400 uppercase">
                      Visual Asset
                    </h4>
                    <button
                      onClick={generateVisual}
                      disabled={loadingImage}
                      className="flex items-center gap-2 rounded-full bg-blue-50 px-6 py-2 text-[10px] font-black tracking-widest text-blue-600 uppercase transition-all hover:bg-blue-100"
                    >
                      {loadingImage ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Sparkles size={12} />
                      )}
                      {finalImage ? "Re-Synthesize" : "Synthesize Visual"}
                    </button>
                  </div>

                  <div className="relative aspect-square overflow-hidden rounded-[3rem] bg-slate-50 shadow-2xl ring-1 ring-slate-100">
                    {finalImage ? (
                      <Image
                        src={finalImage}
                        alt="Visual"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-slate-200">
                        <Palette size={60} strokeWidth={1} />
                        <span className="text-[10px] font-bold tracking-widest uppercase">
                          Waiting for signal
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4">
                    <button
                      onClick={() => saveToHistory(generatedData, finalImage)}
                      className="flex flex-1 items-center justify-center gap-3 rounded-[2rem] bg-slate-950 py-5 text-xs font-black tracking-widest text-white uppercase shadow-xl transition-all hover:bg-blue-600"
                    >
                      <Save size={18} />{" "}
                      {editingId ? "Update Archive" : "Save to Vault"}
                    </button>
                    {finalImage && (
                      <button
                        onClick={downloadImage}
                        className="rounded-[2rem] border border-slate-200 bg-white p-5 text-slate-900 shadow-sm transition-all hover:bg-slate-50"
                      >
                        <Download size={20} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Sidebar: Archive (Fixed Width) */}
        <aside className="hidden w-[320px] overflow-y-auto border-l border-slate-100 bg-[#F9FAFB] lg:block">
          <div className="space-y-8 p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History size={16} className="text-slate-400" />
                <span className="text-[10px] font-black tracking-[0.2em] text-slate-900 uppercase">
                  Archive
                </span>
              </div>
              <span className="text-[10px] font-bold text-slate-400">
                {history.length} items
              </span>
            </div>

            <div className="space-y-6">
              {history.map((item) => (
                <div
                  key={item.id}
                  onClick={() => loadFromHistory(item)}
                  className={`group relative cursor-pointer rounded-[2rem] border p-5 transition-all ${editingId === item.id ? "border-blue-500 bg-white shadow-xl" : "border-transparent bg-transparent hover:bg-white hover:shadow-md"}`}
                >
                  <button
                    onClick={(e) => deleteFromHistory(e, item.id)}
                    className="absolute top-2 right-2 z-10 rounded-full bg-white p-2 text-slate-200 opacity-0 shadow-sm transition-all group-hover:opacity-100 hover:text-red-500"
                  >
                    <Trash2 size={12} />
                  </button>

                  {item.image && (
                    <div className="relative mb-4 aspect-video overflow-hidden rounded-2xl shadow-sm">
                      <Image
                        src={item.image}
                        alt="prev"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  )}
                  <h4 className="mb-2 line-clamp-1 text-sm font-black text-slate-900">
                    {item.headline}
                  </h4>
                  <p className="line-clamp-2 text-[11px] leading-relaxed font-medium text-slate-400">
                    {item.body}
                  </p>
                  <div className="mt-4 flex justify-end">
                    <ChevronRight
                      size={14}
                      className="text-slate-200 transition-colors group-hover:text-blue-500"
                    />
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                <div className="py-20 text-center text-slate-300">
                  <History size={40} className="mx-auto mb-4 opacity-10" />
                  <p className="text-[10px] font-bold tracking-widest uppercase">
                    Vault is empty
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
