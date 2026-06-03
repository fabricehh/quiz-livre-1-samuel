'use client'

import { useState, useMemo, useCallback } from 'react'
import { ALL_QUESTIONS, CATEGORIES } from '@/app/data/questions-prod'

const PASSWORD = 'ELISHAMOURS'

function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue]   = useState('')
  const [error, setError]   = useState(false)

  const submit = () => {
    if (value.trim().toUpperCase() === PASSWORD) {
      onUnlock()
    } else {
      setError(true)
      setValue('')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-3xl border border-gray-100 shadow-sm p-8 flex flex-col items-center gap-6">
        <span className="text-5xl leading-none" aria-hidden>📖</span>
        <div className="text-center">
          <h1 className="text-lg font-semibold text-gray-900">Quiz – 1 Samuel</h1>
          <p className="text-sm text-gray-400 mt-1">Entrez le mot de passe pour accéder</p>
        </div>

        <div className="w-full flex flex-col gap-3">
          <input
            type="password"
            value={value}
            onChange={e => { setValue(e.target.value); setError(false) }}
            onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="Mot de passe"
            autoFocus
            className={`w-full rounded-2xl border px-4 py-3 text-base text-center tracking-widest
              text-gray-900 placeholder-gray-400 shadow-sm outline-none transition-colors
              focus:ring-2 focus:ring-emerald-100
              ${error
                ? 'border-red-300 focus:border-red-400'
                : 'border-gray-200 focus:border-emerald-400'
              }`}
          />
          {error && (
            <p className="text-xs text-red-500 text-center">Mot de passe incorrect</p>
          )}
          <button
            onClick={submit}
            className="w-full rounded-2xl bg-emerald-500 py-3.5 text-sm font-semibold text-white
              shadow-sm active:bg-emerald-700 transition-colors"
          >
            Accéder
          </button>
        </div>
      </div>
    </div>
  )
}

const PER_PAGE = 10

const CAT_COLORS: Record<string, string> = {
  "Naissance & Enfance":     "bg-rose-100 text-rose-700",
  "Samuel le prophète":      "bg-purple-100 text-purple-700",
  "Saül – roi d'Israël":     "bg-amber-100 text-amber-700",
  "David & Goliath":         "bg-blue-100 text-blue-700",
  "David & Saül":            "bg-sky-100 text-sky-700",
  "Géographie & lieux":      "bg-teal-100 text-teal-700",
  "Personnages secondaires":  "bg-orange-100 text-orange-700",
  "Batailles & guerres":     "bg-red-100 text-red-700",
  "Objets sacrés":           "bg-yellow-100 text-yellow-700",
  "Faits précis":            "bg-green-100 text-green-700",
  "Verset d'or":             "bg-indigo-100 text-indigo-700",
}


export default function QuizClient() {
  const [unlocked, setUnlocked]       = useState(false)
  const [search, setSearch]           = useState('')
  const [selectedCat, setSelectedCat] = useState('')
  const [page, setPage]               = useState(0)
  const [revealed, setRevealed]       = useState<Set<number>>(new Set())

  const filtered = useMemo(() => {
    const s = search.toLowerCase()
    return ALL_QUESTIONS.filter((q) => {
      const matchText = !s || q.q.toLowerCase().includes(s) || q.a.toLowerCase().includes(s)
      const matchCat  = !selectedCat || q.cat === selectedCat
      return matchText && matchCat
    })
  }, [search, selectedCat])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const safePage   = Math.min(page, totalPages - 1)
  const start      = safePage * PER_PAGE
  const pageItems  = filtered.slice(start, start + PER_PAGE)

  const handleSearch = useCallback((v: string) => { setSearch(v); setPage(0) }, [])
  const handleCat    = useCallback((v: string) => { setSelectedCat(v); setPage(0) }, [])

  const toggleReveal = useCallback((idx: number) => {
    setRevealed(prev => {
      const next = new Set(prev)
      next.has(idx) ? next.delete(idx) : next.add(idx)
      return next
    })
  }, [])

  const toggleAllPage = useCallback(() => {
    const indices  = pageItems.map(item => ALL_QUESTIONS.indexOf(item))
    const allShown = indices.every(i => revealed.has(i))
    setRevealed(prev => {
      const next = new Set(prev)
      allShown
        ? indices.forEach(i => next.delete(i))
        : indices.forEach(i => next.add(i))
      return next
    })
  }, [pageItems, revealed])

  const goPage = (dir: number) => {
    setPage(p => Math.max(0, Math.min(totalPages - 1, p + dir)))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const progress        = Math.round((revealed.size / ALL_QUESTIONS.length) * 100)
  const pageAllRevealed = pageItems.length > 0 && pageItems.every(item => revealed.has(ALL_QUESTIONS.indexOf(item)))

  if (!unlocked) return <PasswordGate onUnlock={() => setUnlocked(true)} />

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* ── Sticky header ── */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 pt-4 pb-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl leading-none" aria-hidden>📖</span>
              <div>
                <h1 className="text-base font-semibold text-gray-900 leading-tight">
                  Quiz – 1 Samuel
                </h1>
                <p className="text-xs text-gray-400 mt-0.5">
                  {revealed.size} / {ALL_QUESTIONS.length} révélées &middot; page {safePage + 1}/{totalPages}
                </p>
              </div>
            </div>
            <span className="text-xl font-bold text-emerald-600 tabular-nums">{progress}%</span>
          </div>

          {/* Progress bar */}
          <div
            className="h-1.5 rounded-full overflow-hidden bg-gray-100"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      {/* ── Scrollable body ── */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 pt-4 pb-32">

        {/* Search */}
        <div className="relative mb-3">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
            fill="none" stroke="currentColor" strokeWidth={2}
            viewBox="0 0 24 24" aria-hidden
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Rechercher une question ou réponse…"
            className="w-full rounded-2xl border border-gray-200 bg-white pl-10 pr-4 py-3
              text-base text-gray-900 placeholder-gray-400 shadow-sm
              focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* Category pills – horizontal scroll */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-3 -mx-4 px-4 scrollbar-none">
          <button
            onClick={() => handleCat('')}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium border transition-colors ${
              !selectedCat
                ? 'bg-emerald-500 text-white border-emerald-500'
                : 'bg-white text-gray-600 border-gray-200 active:bg-gray-50'
            }`}
          >
            Toutes
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => handleCat(cat)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium border transition-colors ${
                selectedCat === cat
                  ? 'bg-emerald-500 text-white border-emerald-500'
                  : 'bg-white text-gray-600 border-gray-200 active:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Count + toggle-all */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-gray-400">
            {filtered.length} question{filtered.length !== 1 ? 's' : ''}
          </span>
          <button
            onClick={toggleAllPage}
            className="text-xs font-semibold text-emerald-600 py-1.5 px-2 -mr-2 active:opacity-60"
          >
            {pageAllRevealed ? 'Tout masquer' : 'Tout révéler'}
          </button>
        </div>

        {/* ── Question cards ── */}
        {pageItems.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">
            Aucune question ne correspond à votre recherche.
          </div>
        ) : (
          <div className="space-y-3">
            {pageItems.map((item, idx) => {
              const globalIdx  = ALL_QUESTIONS.indexOf(item)
              const isRevealed = revealed.has(globalIdx)
              const tagColor   = CAT_COLORS[item.cat] ?? 'bg-gray-100 text-gray-600'

              return (
                <div
                  key={globalIdx}
                  onClick={() => toggleReveal(globalIdx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && toggleReveal(globalIdx)}
                  aria-expanded={isRevealed}
                  className={`
                    bg-white rounded-2xl border shadow-sm cursor-pointer select-none
                    transition-all duration-150 active:scale-[0.985] active:shadow-none
                    ${isRevealed ? 'border-emerald-200' : 'border-gray-100'}
                  `}
                >
                  {/* Top row: number + category */}
                  <div className="flex items-center justify-between px-4 pt-3 pb-1">
                    <span className="text-xs font-semibold text-gray-300">
                      {start + idx + 1}
                    </span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${tagColor}`}>
                      {item.cat}
                    </span>
                  </div>

                  {/* Question */}
                  <div className="px-4 pb-3">
                    <p className="text-[15px] leading-snug font-medium text-gray-900 mb-1.5">
                      {item.q}
                    </p>

                    {/* Answer */}
                    {isRevealed && (
                      <div className="mt-3 pt-3 border-t border-emerald-100">
                        <p className="text-sm text-gray-600 leading-relaxed">
                          <span className="text-emerald-600 font-semibold mr-1">✓ Réponse :</span>
                          {item.a}
                        </p>
                      </div>
                    )}

                    <p className="text-[11px] text-gray-300 mt-2">
                      {isRevealed ? '▲ Masquer' : '▼ Voir la réponse'}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      {/* ── Fixed bottom navigation ── */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-gray-100"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="max-w-2xl mx-auto flex items-center gap-3 px-4 py-3">
          <button
            onClick={() => goPage(-1)}
            disabled={safePage === 0}
            className="flex-1 rounded-2xl border border-gray-200 bg-white py-3.5
              text-sm font-semibold text-gray-700 shadow-sm
              active:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            ← Précédent
          </button>

          <div className="flex flex-col items-center shrink-0 w-10">
            <span className="text-sm font-bold text-gray-800 leading-none">{safePage + 1}</span>
            <span className="text-xs text-gray-400 leading-none mt-0.5">/{totalPages}</span>
          </div>

          <button
            onClick={() => goPage(1)}
            disabled={safePage === totalPages - 1}
            className="flex-1 rounded-2xl bg-emerald-500 py-3.5
              text-sm font-semibold text-white shadow-sm
              active:bg-emerald-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Suivant →
          </button>
        </div>
      </nav>

    </div>
  )
}
