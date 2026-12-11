"use client"

import React, { useState, useRef, useEffect } from 'react'
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion'
import { Award, BadgeCheck, Medal, Rocket, Shield, Star, Trophy, Zap } from 'lucide-react'
import { SectionHeader } from "@/components/SectionHeader"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
}

interface CompetitionEntry {
  title: string
  issuer: string
  date: string
  description: string
  icon: React.ReactNode
  badge: string
  badgeColor: string
  achievement: string
  highlight?: boolean
  highlightColor?: "crimson" | "purple"
  noGold?: boolean
}

const competitions: CompetitionEntry[] = [
  {
    title: "AMD Developer Hackathon",
    issuer: "AMD | Google Deepmind",
    date: "Jul 2026",
    description: "Top 20 Global Standing out of 20,000+ participants & 4,000+ teams worldwide as a solo competitor. Achieved 94% high agent accuracy on the AMD Harness Eval across 8 domains while using only 4,000+ tokens, demonstrating highly efficient general-purpose AI agents without sacrificing accuracy. Mentored and judged by senior software engineers from Google, AMD, AWS, and more.",
    icon: <Trophy className="h-5 w-5 text-white dark:text-red-300" />,
    badge: "Top 20 Global",
    badgeColor: "bg-white text-[hsl(0_68%_44%)] border border-[hsl(0_68%_44%)]/30 font-bold dark:bg-white dark:text-black dark:border-white/50 dark:font-bold",
    achievement: "94% Accuracy | 4K Tokens",
    highlight: true,
    highlightColor: "crimson",
  },
  {
    title: "XERJ Corpus Hub — AI Agents Contributor",
    issuer: "XERJ Corpus Hub · Oct 2026",
    date: "Oct 2026",
    description: "Tuklas-Agent repository scouted, reviewed and indexed into the XERJ Corpus Hub as an open reference memory implementation for AI coding agents, alongside                          industry-standard repositories from Google, Nvidia, Microsoft, OpenClaw, Hugging Face, ECC and Llama.cpp, etc.",
    icon: <Shield className="h-5 w-5 text-white dark:text-violet-300" />,
    badge: "Indexed",
    badgeColor: "bg-white text-[hsl(265_50%_45%)] border border-[hsl(265_50%_45%)]/30 font-bold dark:bg-violet-600 dark:text-foreground dark:border-violet-500/70 dark:font-bold",
    achievement: "Corpus Hub Selection",
    highlight: true,
    highlightColor: "purple",
  },
  {
    title: "Google Scholar",
    issuer: "DICT x Google",
    date: "Sep 2025",
    description: "Selected as a Google Scholar under the DICT x Google program, earning the Google Career Certificate.",
    icon: <Award className="h-5 w-5 text-red-400 dark:text-red-400" />,
    badge: "Scholar",
    badgeColor: "bg-red-500/20 text-red-400 border-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30",
    achievement: "Google Career Certificate",
    noGold: true,
  },
  {
    title: "DataCamp",
    issuer: "DataCamp",
    date: "Jan 2025",
    description: "Awarded the Data Science & Engineering Scholar credential by DataCamp in recognition of completed data science and engineering training.",
    icon: <BadgeCheck className="h-5 w-5 text-red-400 dark:text-red-400" />,
    badge: "Scholar",
    badgeColor: "bg-red-500/20 text-red-400 border-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30",
    achievement: "Data Science & Engineering Scholar",
    noGold: true,
  },
  {
    title: "AI Singapore - National AI Student Challenge",
    issuer: "AWS | AI Singapore",
    date: "2025",
    description: "National AI Student Challenge Champion (Top 1 Baguio), ranked Top 1 nationwide (Philippines), Top 3 in the PH League, and Top 9-11 peak rank and final rank of Top 15 in the ASEAN League for LLM optimization.",
    icon: <Trophy className="h-5 w-5 text-red-400 dark:text-red-400" />,
    badge: "Rankings",
    badgeColor: "bg-red-500/20 text-red-400 border-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30",
    achievement: "1st Place PH (Peak Rank)",
    noGold: true,
  },
  {
    title: "CS Thesis Project Validated by Former US-Based IBM Senior SWE",
    issuer: "Richard Jakelski",
    date: "Apr 2026",
    description: "Externally validated and evaluated through the AgenticHinaing Eval Framework — grounded in agentic system evaluation methodologies drawn from research-level implementation standards. CS Thesis Project associated with University of the Cordilleras.",
    icon: <BadgeCheck className="h-5 w-5 text-red-400 dark:text-red-400" />,
    badge: "Validated",
    badgeColor: "bg-red-500/20 text-red-400 border-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30",
    achievement: "External Validation",
    noGold: true,
  },
{
    title: "Avaron - Atlanta Tech Village",
    issuer: "Atlanta Tech Village (4th Largest US Startup Hub)",
    date: "2026",
    description: "AI Engineer at Avaron, deployed at Atlanta Tech Village in Buckhead - the 4th largest startup hub in the United States. Building avaron's mission and vision world's first autonomous self-healing data center.",
    icon: <Rocket className="h-5 w-5 text-red-400 dark:text-red-400" />,
    badge: "Venture Engineer",
    badgeColor: "bg-red-500/20 text-red-400 border-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30",
    achievement: "4th Largest US Tech Hub",
    noGold: true,
  },
  {
    title: "DICT STEP UP Pre-Acceleration Program",
    issuer: "Department of Information and Communications Technology",
    date: "2025",
    description: "Selected for regional pre-acceleration program for Tarana-ai, an agentic travel app recognized as a promising tech venture by DICT CAR Philippines.",
    icon: <Star className="h-5 w-5 text-red-400 dark:text-red-400" />,
    badge: "Selected",
    badgeColor: "bg-red-500/20 text-red-400 border-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30",
    achievement: "Regional Selection",
    noGold: true,
  },
  {
    title: "AWS Cloud Club - Chief Skill-Builder",
    issuer: "UC Baguio",
    date: "2025",
    description: "Pioneered the AWS Learning Cloud Club as Chief Skill-Builder Chairperson to promote cloud and ML upskilling among CS students.",
    icon: <Medal className="h-5 w-5 text-red-400 dark:text-red-400" />,
    badge: "Leadership",
    badgeColor: "bg-red-500/20 text-red-400 border-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30",
    achievement: "Founding Team",
    noGold: true,
  },
  {
    title: "Philippine Startup Challenge",
    issuer: "DICT CAR",
    date: "2024",
    description: "Led technical execution for a Finance and Travel app, achieving Semi-Finalist in PSC9 and Finalist in PSCX with over 1000+ startups in the region CAR.",
    icon: <Zap className="h-5 w-5 text-red-400 dark:text-red-400" />,
    badge: "Finalist (9 & X)",
    badgeColor: "bg-red-500/20 text-red-400 border-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30",
    achievement: "Top Startups in the Cordillera Region",
    noGold: true,
  },
  {
    title: "AI.DEAS FOR IMPACT 2025",
    issuer: "DICT CAR",
    date: "2025",
    description: "Finalist in the AI.DEAS FOR IMPACT 2025 competition for solo develop traffic-aware navigation app",
    icon: <Shield className="h-5 w-5 text-red-400 dark:text-red-400" />,
    badge: "Finalist",
    badgeColor: "bg-red-500/20 text-red-400 border-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30",
    achievement: "3rd Place",
    noGold: true,
  },
  {
    title: "Tarana AI - LGU Supported",
    issuer: "LGU Baguio City",
    date: "2025",
    description: "Enterprise-grade Agentic AI RAG travel platform supported by LGU Baguio City with 100+ beta users.",
    icon: <Award className="h-5 w-5 text-red-400 dark:text-red-400" />,
    badge: "LGU Partner",
    badgeColor: "bg-red-500/20 text-red-400 border-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30",
    achievement: "Gov Partnership",
    noGold: true,
  },
  ]

export default function Competitions() {
  const prefersReducedMotion = useReducedMotion()
  const [expandedCard, setExpandedCard] = useState<number | null>(null)
  const modalRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (expandedCard === null) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpandedCard(null)
    }
    document.addEventListener('keydown', onKeyDown)

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    modalRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [expandedCard])

  const getCardClasses = (comp: CompetitionEntry) => {
    if (!comp.highlight) {
      return "bg-foreground/5 border-foreground/10 hover:border-foreground/20 dark:bg-white/5 dark:border-white/10"
    }
    if (comp.highlightColor === "purple") {
      return "bg-violet-600/90 border-white/30 hover:border-white/50 text-white shadow-[0_0_30px_-8px_rgba(138,43,226,0.35)] hover:shadow-[0_0_40px_-8px_rgba(138,43,226,0.45)] dark:bg-violet-900/40 dark:border-violet-600/50 dark:hover:border-violet-500/70 dark:text-foreground dark:shadow-[0_0_30px_-8px_rgba(138,43,226,0.15)] dark:hover:shadow-[0_0_40px_-8px_rgba(138,43,226,0.25)]"
    }
    return "bg-[hsl(0_68%_44%)] border-white/30 hover:border-white/50 text-white shadow-[0_0_30px_-8px_rgba(190,30,45,0.35)] hover:shadow-[0_0_40px_-8px_rgba(190,30,45,0.45)] dark:bg-red-900/30 dark:border-red-600/50 dark:hover:border-red-500/70 dark:text-foreground dark:shadow-[0_0_30px_-8px_rgba(220,38,38,0.15)] dark:hover:shadow-[0_0_40px_-8px_rgba(220,38,38,0.25)]"
  }

  /* The open card is a modal surface, not a grid card. The card fill is
     deliberately thin so the page shows through; at modal size over a dimmed
     backdrop that same fill leaves body copy fighting the blurred page. Keep
     the glass material but raise it to 95% density, then restore text contrast
     on top. */
  const getModalSurface = (comp: CompetitionEntry) => {
    if (!comp.highlight) {
      return "bg-background/95 border-foreground/15 dark:border-white/15"
    }
    if (comp.highlightColor === "purple") {
      return "bg-violet-700 border-white/40 text-white dark:bg-violet-950/95 dark:border-violet-500/60 dark:text-foreground"
    }
    return "bg-[hsl(0_68%_44%)] border-white/40 text-white dark:bg-red-950/95 dark:border-red-500/60 dark:text-foreground"
  }

  const renderCardContent = (comp: CompetitionEntry, compact: boolean, expanded = false) => (
    <>
      <div className={expanded && comp.highlight ? "mb-4 flex items-center justify-between gap-3" : "contents"}>
        {comp.highlight && (
          <div className={`px-2 py-0.5 text-[8px] font-mono uppercase tracking-wider z-20 ${expanded ? "" : "absolute -top-2 left-4"} ${comp.highlightColor === "purple" ? "bg-white text-[hsl(265_50%_45%)] dark:bg-violet-600 dark:text-foreground" : "bg-white text-[hsl(0_68%_44%)] dark:bg-red-600 dark:text-foreground"}`}>
            Featured
          </div>
        )}
        <div className={expanded && comp.highlight ? "z-10" : "absolute top-4 right-4 z-10"}>
          <span className={`px-2 py-1 text-[8px] font-mono uppercase border rounded-sm ${expanded && !comp.highlight ? "bg-red-500/15 text-red-700 border-red-600/30 dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/40" : comp.badgeColor}`}>
            {comp.badge}
          </span>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className={`shrink-0 p-2 border ${comp.highlight ? (comp.highlightColor === "purple" ? "bg-white/15 border-white/30 dark:bg-violet-950/60 dark:border-violet-600/40" : "bg-white/15 border-white/30 dark:bg-red-950/60 dark:border-red-600/40") : "bg-foreground/5 border-foreground/10 dark:bg-white/5 dark:border-white/10"}`}>
          {comp.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`text-base font-bold tracking-tight mb-1 break-words ${expanded && comp.highlight ? "" : "pr-20 md:pr-16"} ${comp.highlight ? "text-white dark:text-foreground" : "text-foreground"}`}>{comp.title}</h3>
          {comp.issuer !== comp.title && (
            <p className={`text-[10px] font-mono uppercase tracking-widest mb-3 break-words ${comp.highlight ? (expanded ? "text-white/95 dark:text-foreground/65" : "text-white/70 dark:text-foreground/40") : (expanded ? "text-foreground/65" : "text-foreground/40")}`}>{comp.issuer}</p>
          )}
          <p className={`text-xs leading-relaxed break-words ${comp.highlight ? (expanded ? "text-white/95 dark:text-foreground/80" : "text-white/80 dark:text-foreground/60") : (expanded ? "text-foreground/75" : "text-foreground/60")} ${compact ? "line-clamp-3" : ""}`}>{comp.description}</p>
        </div>
      </div>
      <div className={`mt-4 pt-4 border-t flex flex-wrap justify-between items-center gap-2 ${comp.highlight ? (comp.highlightColor === "purple" ? "border-white/25 dark:border-violet-600/30" : "border-white/25 dark:border-red-600/30") : (expanded ? "border-foreground/10 dark:border-white/10" : "border-foreground/5")}`}>
        <span className={`text-[10px] font-mono ${comp.highlight ? (expanded ? "text-white/95 dark:text-foreground/60" : "text-white/60 dark:text-foreground/30") : (expanded ? "text-foreground/65" : "text-foreground/30")}`}>{comp.date}</span>
        <span className={`text-[10px] font-mono ${comp.highlight ? (expanded ? (comp.highlightColor === "purple" ? "text-violet-100 dark:text-violet-300" : "text-white dark:text-red-300") : (comp.highlightColor === "purple" ? "text-white/90 dark:text-violet-400/80" : "text-white/90 dark:text-red-400/80")) : (expanded ? "text-red-700 dark:text-red-400" : "text-red-400/60")}`}>{comp.achievement}</span>
      </div>
    </>
  )

  return (
    <section id="competitions" className="py-20 px-4 overflow-x-hidden">
      <motion.div
        variants={prefersReducedMotion ? {} : containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        className="max-w-7xl mx-auto mb-12"
      >
        <SectionHeader index="06" title="Featured Competitions & Achievements" eyebrow="Achievements" meta="RANKINGS" />
        <motion.p variants={itemVariants} className="text-foreground/50 max-w-xl -mt-8">
          Featured recognition, rankings, and achievements in AI, cloud, and software development.
        </motion.p>
      </motion.div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {competitions.map((comp, i) => (
          <motion.article
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1, margin: "0px 0px -50px 0px" }}
            transition={{ delay: prefersReducedMotion ? 0 : i * 0.05, duration: 0.4, ease: "easeOut" }}
            style={{ transform: "translateZ(0)" }}
            className={`card-hover-lift relative p-6 border rounded-sm transition-[border-color,box-shadow] duration-300 cursor-pointer ${getCardClasses(comp)}`}
            onClick={() => setExpandedCard(i)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setExpandedCard(i) }}
            aria-label={`View ${comp.title} details`}
          >
            {renderCardContent(comp, true)}
          </motion.article>
        ))}
      </div>
      <AnimatePresence>
        {expandedCard !== null && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setExpandedCard(null)}
            />
            <motion.div
              className="fixed inset-0 z-[60] flex items-center justify-center p-4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", duration: 0.5, bounce: 0.2 }}
              onClick={() => setExpandedCard(null)}
            >
              <motion.article
                ref={modalRef as React.RefObject<HTMLElement>}
                className={`relative p-6 sm:p-8 border rounded-sm max-w-3xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain shadow-[0_24px_80px_-32px_rgba(0,0,0,0.6)] ${getModalSurface(competitions[expandedCard])}`}
                onClick={(e) => e.stopPropagation()}
                tabIndex={-1}
              >
                {renderCardContent(competitions[expandedCard], false, true)}
              </motion.article>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  )
}
