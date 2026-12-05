/**
 * AI Service Layer
 * Supports Google Gemini API (gemini-1.5-flash) and intelligent contextual template engine.
 */

/**
 * Call Google Gemini REST API
 */
/**
 * Call Google Gemini REST API with multi-model fallback
 */
const callGeminiAPI = async ({ prompt, apiKey }) => {
  const models = [
    'gemini-3.1-flash-lite', // Super fast ~2s latency
    'gemini-3.5-flash',
    'gemini-3.8-flash',
  ];

  let lastError = null;

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error?.message || `Status ${response.status}`
        );
      }

      const data = await response.json();
      const parts = data.candidates?.[0]?.content?.parts || [];
      const text = parts.map((p) => p.text || '').filter(Boolean).join('\n');
      if (text && text.trim()) {
        return { text: text.trim(), model };
      }
    } catch (err) {
      lastError = err;
      console.warn(`[AI Engine] Model ${model} unavailable: ${err.message}. Trying next candidate...`);
    }
  }

  throw lastError || new Error('All Gemini models were unavailable.');
};

/**
 * Generate formatted AI content
 * @param {Object} params
 * @param {string} params.topic
 * @param {string} params.contentType
 * @param {string} params.tone
 * @param {string} params.length
 */
const generateContent = async ({ topic, contentType, tone = 'Professional', length = 'Medium (~300 words)' }) => {
  const apiKey = process.env.GEMINI_API_KEY;

  // Construct structured prompt for AI
  const prompt = `You are an expert AI copywriter and marketing strategist.
Generate a high-converting, polished ${contentType} on the topic: "${topic}".
Tone: ${tone}
Target Length: ${length}

Formatting guidelines:
- Use clean Markdown with headers, bold text, and bullet points.
- Ensure the tone is consistently ${tone.toLowerCase()}.
- Provide actionable, engaging, and professional writing suitable for modern SaaS, marketing, or business use.`;

  // 1. If GEMINI_API_KEY is provided and not empty, invoke Gemini API
  if (apiKey && apiKey.trim().length > 10) {
    try {
      console.log(`\n🤖 [AI Engine] Synthesizing copy using Google Gemini API for topic: "${topic}"...`);
      const { text: aiText, model: usedModel } = await callGeminiAPI({ prompt, apiKey });
      console.log(`✅ [AI Engine] Successfully generated ${aiText.length} characters using Google Gemini (${usedModel})!\n`);
      return {
        text: aiText,
        source: `Google Gemini (${usedModel})`,
      };
    } catch (err) {
      console.warn(`\n⚠️ [AI Engine Warning] All Gemini API models failed: ${err.message}`);
      console.warn(`👉 Falling back to contextual template engine.\n`);
    }
  } else {
    console.log(`\nℹ️ [AI Engine] No GEMINI_API_KEY found in server/.env. Using contextual template engine for topic: "${topic}".\n`);
  }

  // 2. Intelligent Contextual Template Engine (Fallback & Demo Mode)
  const cleanTopic = topic.trim();
  const cleanTone = tone.trim();

  const templates = {
    'Blog Post': `# ${cleanTopic}: The Definitive Guide for 2026

*Meta Description: Discover proven strategies and actionable frameworks to master ${cleanTopic} with a ${cleanTone.toLowerCase()} approach.*

---

## Introduction
In today's fast-paced environment, **${cleanTopic}** has transformed from an optional initiative into a foundational competitive advantage. Whether you are leading a high-growth team, building a modern business, or sharpening personal workflows, mastering the nuances of this subject delivers immediate, outsized leverage.

## Why ${cleanTopic} Matters Right Now
Recent industry shifts highlight three primary catalysts driving the urgency behind ${cleanTopic}:
- **Accelerating Expectations**: Audiences and stakeholders demand faster turnaround times without sacrificing output quality.
- **Workflow Efficiency**: Eliminating repetitive friction unlocks creative and strategic bandwidth.
- **Measurable ROI**: Teams that systematically implement best practices in ${cleanTopic} observe a 3x higher retention and conversion rate.

## 3 Core Strategies for Success

### 1. Establish Structured Foundations
Before jumping into advanced execution, audit your baseline metrics around ${cleanTopic}. Document clear milestones, assign ownership, and define what meaningful completion looks like.

### 2. Maintain a ${cleanTone} Voice and Rhythm
Communication style dictates trust. Embracing a **${cleanTone.toLowerCase()}** tone ensures your messaging resonates authentically with your intended demographic while upholding clarity and conviction.

### 3. Continuous Iteration & Measurement
Track key performance indicators weekly. Gather qualitative feedback from users and rapidly test micro-improvements to keep your approach ahead of industry curves.

## Actionable Takeaways
1. Review current bottlenecks related to ${cleanTopic}.
2. Deploy a 7-day pilot testing the recommendations outlined above.
3. Standardize your successful experiments into permanent company playbooks.

## Conclusion
Mastering **${cleanTopic}** does not happen overnight—it is the compound result of thoughtful execution, a ${cleanTone.toLowerCase()} approach, and consistent iteration. Start small today, measure results, and scale what works.`,

    'Social Media Post': `🚀 **The truth about ${cleanTopic} that nobody talks about...**

Most people overcomplicate it. They spend weeks debating theories instead of shipping simple, high-impact experiments.

Here are the 3 non-negotiable principles we swear by:

1️⃣ **Clarity over cleverness**
Your audience shouldn't have to decode your message. Speak plainly and focus on real solutions.

2️⃣ **Keep it ${cleanTone.toLowerCase()}**
Authenticity beats manufactured perfection every single time. Stand by your values.

3️⃣ **Focus on compound momentum**
Small, deliberate actions on ${cleanTopic} today snowball into massive outcomes next quarter.

---

💡 *Key Takeaway:* Stop waiting for the perfect moment. Take your best insight on ${cleanTopic} and execute on it today.

What is your #1 observation or lesson when dealing with ${cleanTopic}? Let’s connect in the comments below! 👇

#Innovation #Leadership #${cleanTopic.replace(/[^a-zA-Z0-9]/g, '')} #SaaS #GrowthMindset`,

    'Email': `Subject: Quick insight regarding ${cleanTopic} (and next steps)

Hi {{FirstName}},

Hope your week is off to a productive start!

I’m reaching out because I’ve been analyzing how forward-thinking teams approach **${cleanTopic}** lately. 

One pattern is strikingly clear: maintaining a **${cleanTone.toLowerCase()}** perspective while eliminating operational friction is yielding remarkable results—often cutting wasted turnaround time by up to 40%.

Here are three quick observations you might find valuable for your current roadmap:
• Streamlining primary inputs around ${cleanTopic} creates instant momentum.
• Removing redundant handoffs sharpens output quality.
• Clear stakeholder communication ensures everyone stays aligned on core KPIs.

Would you be open to a brief 10-minute sync this Thursday or Friday to benchmark notes on how your team is navigating this?

Either way, hope this quick perspective adds value to your week!

Warm regards,

**The CopyCraft Strategy Team**
*CopyCraft AI Platform*`,

    'Product Description': `### Meet the Next-Level Solution for ${cleanTopic}

Elevate your daily workflow with an experience meticulously engineered for modern creators, professionals, and teams. Our latest release for **${cleanTopic}** combines sleek design, intuitive mechanics, and uncompromising reliability.

#### 🌟 Key Benefits & Capabilities:
- **Engineered for Impact**: Seamlessly handles demanding requirements around ${cleanTopic} with zero guesswork.
- **Curated ${cleanTone} Styling**: Built from the ground up to reflect a premium, ${cleanTone.toLowerCase()} aesthetic that instills instant confidence.
- **Time-Saving Automation**: Reclaim valuable hours every week through streamlined presets and frictionless execution.
- **Enterprise-Grade Durability**: Tested extensively to guarantee dependable operation when it matters most.

#### 📐 Technical Specifications:
- **Compatibility**: Universal integration across modern web & mobile environments
- **Deployment**: Instant setup in under 60 seconds
- **Support**: 24/7 priority customer success & knowledge base access

#### 🛡️ Our 30-Day Guarantee
Try it risk-free. If it doesn't dramatically improve how you manage ${cleanTopic}, our team will make it right—no questions asked.`,

    'Ad Copy': `🎯 **High-Converting Ad Variations for ${cleanTopic}**

**Variation A (Problem / Agitation):**
- Headline: Struggling with ${cleanTopic}?
- Primary Text: Stop losing valuable hours to outdated methods. Discover the modern, ${cleanTone.toLowerCase()} approach designed to deliver measurable results in days.
- CTA: Get Started Free

**Variation B (Benefit-Driven):**
- Headline: 10x Your Results on ${cleanTopic}
- Primary Text: Join thousands of innovators who simplified their workflow with our purpose-built platform. Seamless, intuitive, and remarkably fast.
- CTA: Claim Your Free Trial

**Variation C (Social Proof):**
- Headline: The #1 Tool for ${cleanTopic}
- Primary Text: "This completely transformed how our team executes." Experience the difference today with zero risk.
- CTA: Learn More Now`
  };

  const fallbackText =
    templates[contentType] ||
    `# AI Generated Content for ${cleanTopic}

## Overview
This draft was created with a **${cleanTone.toLowerCase()}** tone targeting a length of **${length}**.

### Core Takeaways
- **Focus Area**: ${cleanTopic}
- **Tone**: ${cleanTone}
- **Recommended Channel**: ${contentType}

By aligning your strategy around these parameters, you establish trust and drive measurable engagement.`;

  return {
    text: fallbackText,
    source: 'Contextual Engine (Smart Template)',
  };
};

module.exports = {
  generateContent,
};
