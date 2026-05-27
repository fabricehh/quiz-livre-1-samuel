'use client'

import { useState, useMemo, useCallback } from 'react'
import { ALL_QUESTIONS, CATEGORIES, type Question } from '@/app/data/questions1'

const PER_PAGE = 10

const CAT_COLORS: Record<string, string> = {
  "Naissance & Enfance": "bg-rose-50 text-rose-700 border-rose-200",
  "Samuel le prophète": "bg-purple-50 text-purple-700 border-purple-200",
  "Saül – roi d'Israël": "bg-amber-50 text-amber-700 border-amber-200",
  "David & Goliath": "bg-blue-50 text-blue-700 border-blue-200",
  "David & Saül": "bg-sky-50 text-sky-700 border-sky-200",
  "Géographie & lieux": "bg-teal-50 text-teal-700 border-teal-200",
  "Personnages secondaires": "bg-orange-50 text-orange-700 border-orange-200",
  "Batailles & guerres": "bg-red-50 text-red-700 border-red-200",
  "Objets sacrés": "bg-yellow-50 text-yellow-700 border-yellow-200",
  "Faits précis": "bg-green-50 text-green-700 border-green-200",
}

export default function QuizClient() {
  const [search, setSearch] = useState('')
  const [selectedCat, setSelectedCat] = useState('')
  const [page, setPage] = useState(0)
  const [revealed, setRevealed] = useState<Set<number>>(new Set())

  const filtered = useMemo(() => {
    const s = search.toLowerCase()
    return ALL_QUESTIONS.filter((q) => {
      const matchText = !s || q.q.toLowerCase().includes(s) || q.a.toLowerCase().includes(s)
      const matchCat = !selectedCat || q.cat === selectedCat
      return matchText && matchCat
    })
  }, [search, selectedCat])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const safePage = Math.min(page, totalPages - 1)
  const pageItems = filtered.slice(safePage * PER_PAGE, safePage * PER_PAGE + PER_PAGE)

  const handleSearch = useCallback((v: string) => {
    setSearch(v)
    setPage(0)
  }, [])

  const handleCat = useCallback((v: string) => {
    setSelectedCat(v)
    setPage(0)
  }, [])

  const toggleReveal = useCallback((globalIdx: number) => {
    setRevealed((prev) => {
      const next = new Set(prev)
      if (next.has(globalIdx)) next.delete(globalIdx)
      else next.add(globalIdx)
      return next
    })
  }, [])

  const toggleAllPage = useCallback(() => {
    const indices = pageItems.map((item) => ALL_QUESTIONS.indexOf(item))
    const allShown = indices.every((i) => revealed.has(i))
    setRevealed((prev) => {
      const next = new Set(prev)
      if (allShown) indices.forEach((i) => next.delete(i))
      else indices.forEach((i) => next.add(i))
      return next
    })
  }, [pageItems, revealed])

  const progress = Math.round((revealed.size / ALL_QUESTIONS.length) * 100)

  const pageAllRevealed = pageItems.every((item) => revealed.has(ALL_QUESTIONS.indexOf(item)))

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-2xl px-4 py-6 pb-16">

        {/* Header */}
        <header className="mb-6">
          <div className="flex items-start gap-3">
            <span className="text-3xl" aria-hidden>📖</span>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 leading-tight">
                Quiz – 1 Samuel
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">Version Louis Segond · 100 questions</p>
            </div>
          </div>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {[
            { num: ALL_QUESTIONS.length, label: 'Questions' },
            { num: filtered.length, label: 'Affichées' },
            { num: revealed.size, label: 'Révélées' },
            { num: `${safePage + 1}/${totalPages}`, label: 'Page' },
          ].map(({ num, label }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 text-center">
              <div className="text-2xl font-semibold text-gray-900">{num}</div>
              <div className="text-xs text-gray-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="mb-5 bg-gray-200 rounded-full h-1.5 overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>

        {/* Controls */}
        <div className="mb-4 space-y-2">
          <input
            type="search"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Rechercher une question ou réponse…"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
          <div className="flex gap-2">
            <select
              value={selectedCat}
              onChange={(e) => handleCat(e.target.value)}
              className="flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 shadow-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            >
              <option value="">Toutes les thématiques</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <button
              onClick={toggleAllPage}
              className="shrink-0 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 shadow-sm hover:bg-gray-50 active:bg-gray-100 transition-colors"
            >
              {pageAllRevealed ? 'Masquer' : 'Tout révéler'}
            </button>
          </div>
        </div>

        {/* Question cards */}
        <div className="space-y-2.5 mb-6">
          {pageItems.length === 0 && (
            <div className="text-center py-12 text-gray-400 text-sm">
              Aucune question ne correspond à votre recherche.
            </div>
          )}
          {pageItems.map((item, idx) => {
            const globalIdx = ALL_QUESTIONS.indexOf(item)
            const isRevealed = revealed.has(globalIdx)
            const tagColor = CAT_COLORS[item.cat] ?? 'bg-gray-50 text-gray-600 border-gray-200'

            return (
              <div
                key={globalIdx}
                onClick={() => toggleReveal(globalIdx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleReveal(globalIdx)}
                aria-expanded={isRevealed}
                className={`
                  relative bg-white rounded-2xl border shadow-sm cursor-pointer
                  transition-all duration-200 select-none
                  active:scale-[0.99]
                  ${isRevealed
                    ? 'border-emerald-200 shadow-emerald-50'
                    : 'border-gray-100 hover:border-gray-200 hover:shadow-md'
                  }
                `}
              >
                {isRevealed && (
                  <div className="absolute left-0 top-3 bottom-3 w-1 rounded-full bg-emerald-400 ml-0 rounded-l-2xl" />
                )}
                <div className="px-4 py-4 pl-5">
                  {/* Question number + tag */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-gray-400 shrink-0 pt-0.5">
                      {safePage * PER_PAGE + idx + 1}.
                    </span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium shrink-0 ${tagColor}`}>
                      {item.cat}
                    </span>
                  </div>

                  {/* Question text */}
                  <p className="text-sm text-gray-800 leading-relaxed font-medium mb-2">
                    {item.q}
                  </p>

                  {/* Answer (revealed) */}
                  {isRevealed && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-sm text-gray-600 leading-relaxed">
                        <span className="text-emerald-600 font-semibold mr-1">✓ Réponse :</span>
                        {item.a}
                      </p>
                    </div>
                  )}

                  {/* Toggle hint */}
                  <p className="text-xs text-gray-400 mt-2">
                    {isRevealed ? 'Toucher pour masquer' : 'Toucher pour révéler la réponse'}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Pagination */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setPage((p) => Math.max(0, p - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
            disabled={safePage === 0}
            className="flex-1 rounded-xl border border-gray-200 bg-white py-3 text-sm font-medium text-gray-700 shadow-sm
              hover:bg-gray-50 active:bg-gray-100 transition-colors
              disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ← Précédent
          </button>

          <span className="text-xs text-gray-400 text-center shrink-0">
            {safePage + 1} / {totalPages}
          </span>

          <button
            onClick={() => { setPage((p) => Math.min(totalPages - 1, p + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
            disabled={safePage === totalPages - 1}
            className="flex-1 rounded-xl bg-emerald-500 py-3 text-sm font-medium text-white shadow-sm
              hover:bg-emerald-600 active:bg-emerald-700 transition-colors
              disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Suivant →
          </button>
        </div>
      </div>
    </div>
  )
}
