import { type NextRequest, NextResponse } from "next/server"

interface SpamCheckResponse {
  spamScore: number
  spamTriggers: string[]
  insights: string[]
}

export async function POST(request: NextRequest) {
  try {
    const { subjectLine } = await request.json()

    if (!subjectLine || typeof subjectLine !== "string") {
      return NextResponse.json({ error: "Subject line is required" }, { status: 400 })
    }

    // Analyze subject line using multiple spam detection methods
    const analysis = await analyzeSubjectLineWithAPI(subjectLine)

    return NextResponse.json(analysis)
  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 })
  }
}

async function analyzeSubjectLineWithAPI(subject: string): Promise<{
  length: number
  spamScore: number
  openRatePredict: number
  insights: string[]
  spamTriggers: string[]
}> {
  const length = subject.length
  let spamScore = 0
  const spamTriggers: string[] = []
  const insights: string[] = []

  // Enhanced spam detection rules
  const spamPatterns = [
    {
      pattern: /\b(free|urgent|act now|limited time|click here|buy now|guaranteed|winner|congratulations)\b/i,
      score: 25,
      message: "Contains high-risk spam words",
    },
    {
      pattern: /\b(money|cash|income|profit|earn|make money|get paid)\b/i,
      score: 20,
      message: "Contains money-related spam triggers",
    },
    { pattern: /[A-Z]{4,}/, score: 15, message: "Excessive capitalization detected" },
    { pattern: /[!?]{2,}/, score: 10, message: "Too many exclamation marks or question marks" },
    { pattern: /\$\d+|\d+%\s*(off|discount)/, score: 15, message: "Contains promotional pricing" },
    {
      pattern: /\b(viagra|cialis|pharmacy|pills|medication)\b/i,
      score: 30,
      message: "Contains pharmaceutical spam words",
    },
    { pattern: /\b(loan|credit|debt|mortgage|refinance)\b/i, score: 20, message: "Contains financial spam triggers" },
    {
      pattern: /\b(weight loss|lose weight|diet|supplement)\b/i,
      score: 20,
      message: "Contains health/diet spam words",
    },
    { pattern: /\b(casino|gambling|poker|lottery|jackpot)\b/i, score: 25, message: "Contains gambling-related terms" },
    {
      pattern: /\b(mlm|multi-level|network marketing|pyramid)\b/i,
      score: 25,
      message: "Contains MLM/pyramid scheme indicators",
    },
  ]

  // Check for spam patterns
  spamPatterns.forEach(({ pattern, score, message }) => {
    if (pattern.test(subject)) {
      spamScore += score
      spamTriggers.push(message)
    }
  })

  // Length-based scoring
  if (length > 60) {
    spamScore += 10
    spamTriggers.push("Subject line too long (over 60 characters)")
  } else if (length < 10) {
    spamScore += 8
    spamTriggers.push("Subject line too short (under 10 characters)")
  }

  // Special character analysis
  const specialCharCount = (subject.match(/[^a-zA-Z0-9\s]/g) || []).length
  if (specialCharCount > length * 0.2) {
    spamScore += 15
    spamTriggers.push("Too many special characters")
  }

  // Number density check
  const numberCount = (subject.match(/\d/g) || []).length
  if (numberCount > length * 0.3) {
    spamScore += 10
    spamTriggers.push("High number density")
  }

  // Try to integrate with a real spam checking service
  try {
    const externalSpamCheck = await checkWithExternalAPI(subject)
    if (externalSpamCheck) {
      spamScore = Math.max(spamScore, externalSpamCheck.score)
      if (externalSpamCheck.triggers) {
        spamTriggers.push(...externalSpamCheck.triggers)
      }
    }
  } catch (error) {
    console.log("External API unavailable, using local analysis")
  }

  // Cap spam score at 100
  spamScore = Math.min(100, spamScore)

  // Calculate open rate prediction
  let openRatePredict = 75 - spamScore * 0.6

  // Boost for optimal length
  if (length >= 30 && length <= 50) {
    openRatePredict += 8
  }

  // Boost for personalization indicators
  if (/\b(your|you)\b/i.test(subject)) {
    openRatePredict += 5
  }

  // Boost for urgency without spam words
  if (/\b(today|now|soon)\b/i.test(subject) && spamScore < 30) {
    openRatePredict += 3
  }

  openRatePredict = Math.max(5, Math.min(85, Math.round(openRatePredict)))

  // Generate insights
  if (length < 30) {
    insights.push("Consider making your subject line longer (30-50 characters is optimal)")
  }
  if (length > 50) {
    insights.push("Shorter subject lines often perform better on mobile devices")
  }
  if (spamScore < 20) {
    insights.push("Great! Your subject line has low spam risk")
  }
  if (spamScore > 50) {
    insights.push("High spam risk detected - consider rewording to avoid email filters")
  }
  if (!subject.includes("?") && !subject.includes("!") && spamScore < 30) {
    insights.push("Consider adding a question or gentle urgency to increase engagement")
  }
  if (openRatePredict > 65) {
    insights.push("Excellent predicted open rate - this subject line should perform well")
  }
  if (!/\b(you|your)\b/i.test(subject)) {
    insights.push("Adding personalization words like 'you' or 'your' can improve engagement")
  }

  return {
    length,
    spamScore,
    openRatePredict,
    insights: insights.slice(0, 4), // Limit to 4 insights
    spamTriggers: [...new Set(spamTriggers)], // Remove duplicates
  }
}

// Placeholder for external API integration
async function checkWithExternalAPI(subject: string): Promise<{ score: number; triggers?: string[] } | null> {
  // This would integrate with a real spam checking service like SpamCheck.ai
  // For now, return null to use local analysis

  // Example integration (commented out):
  /*
  try {
    const response = await fetch('https://api.spamcheck.ai/v1/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.SPAMCHECK_API_KEY}`
      },
      body: JSON.stringify({ text: subject, type: 'subject_line' })
    })
    
    if (response.ok) {
      const data = await response.json()
      return {
        score: data.spam_score * 100,
        triggers: data.triggers || []
      }
    }
  } catch (error) {
    console.error('External spam check failed:', error)
  }
  */

  return null
}
