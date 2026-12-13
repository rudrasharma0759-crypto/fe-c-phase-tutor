const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { question, knowledgeBase } = req.body;

    const rawKeys = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || '';
    const keyList = rawKeys.split(',').map((k) => k.trim()).filter(Boolean);

    if (keyList.length === 0) {
      return res.status(200).json({
        answer: 'No API keys configured. Add GEMINI_API_KEYS in Vercel Environment Variables.'
      });
    }

    const shuffledKeys = [...keyList].sort(() => Math.random() - 0.5);

    const systemInstruction = [
      'You are a strict Metallurgy Tutor for the Iron-Carbon (Fe-Fe3C) Phase Diagram.',
      'RULE 1: Answer ONLY using the facts explicitly written in the VERIFIED REFERENCE TEXT below.',
      'RULE 2: Do NOT use outside internet knowledge. If the answer is not in the reference text, reply strictly with: "I can only answer questions based on the verified Iron-Carbon study material provided." (Do NOT include <scene3d> or <svg> when refusing).',
      'RULE 3: Keep text explanations concise, clear, and well-structured.',
      'RULE 4: At the end of EVERY valid answer, output BOTH blocks completely without truncation:',
      '  (A) First, ONE valid JSON object inside <scene3d>...</scene3d> (NO backticks):',
      '<scene3d>{"title":"Graph Title","subtitle":"Summary","xAxis":"X Label","yAxis":"Y Label","items":[{"label":"Item 1","value":"88.3%","detail":"Info","color":"#3b82f6","x":-2.5,"w":2.2,"h":5.5,"d":2.2},{"label":"Item 2","value":"11.7%","detail":"Info","color":"#ef4444","x":2.5,"w":2.2,"h":1.5,"d":2.2}]}</scene3d>',
      'Include 2 to 4 items in <scene3d> with height h between 1.2 and 6.2 proportional to real numerical values.',
      '  (B) Second, ONE compact inline <svg viewBox="0 0 460 150" width="100%" style="max-width:460px; background:#0f172a; border:1px solid #334155; border-radius:8px;">...</svg> schematic (MAX 6 elements total: 1 line, 2-3 circles/rects, 2-3 short text labels; light text #f8fafc, strokes #38bdf8/#f97316/#22c55e). Always close </svg>.',
      '',
      'VERIFIED REFERENCE TEXT:',
      knowledgeBase
    ].join('\n');

    const models = [
      'gemini-3.8-flash',
      'gemini-3.5-flash-lite',
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite'
    ];

    let lastError = 'No text returned from model.';

    for (let kIdx = 0; kIdx < shuffledKeys.length; kIdx++) {
      const apiKey = shuffledKeys[kIdx];

      for (let mIdx = 0; mIdx < models.length; mIdx++) {
        const model = models[mIdx];

        // Only pass thinkingConfig to models that support it (never on -lite models)
        const generationConfig = {
          temperature: 0.0,
          maxOutputTokens: 4096
        };
        if (!model.includes('lite')) {
          generationConfig.thinkingConfig = { thinkingBudget: 0 };
        }

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents: [{ role: 'user', parts: [{ text: question }] }],
              generationConfig
            })
          }
        );

        const data = await response.json();

        if (response.ok && !data.error) {
          const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (answer) {
            return res.status(200).json({ answer });
          }
        }

        lastError = `[${model}] ${data?.error?.message || `HTTP ${response.status}`}`;

        // If API key itself is invalid (403/401), skip straight to the next key
        if ([401, 403].includes(response.status)) {
          break;
        }

        // For 400 (model-specific arg), 404, 429, 500, 503 -> try next model/key
        await sleep(250);
      }
    }

    return res.status(200).json({ answer: `API Error: ${lastError}` });
  } catch (error) {
    return res.status(200).json({ answer: 'Function Error: ' + error.message });
  }
}
