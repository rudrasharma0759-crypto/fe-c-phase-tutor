const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { question, knowledgeBase } = req.body;
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    if (!apiKey) {
      return res.status(200).json({ answer: 'GEMINI_API_KEY is not set in Vercel Environment Variables.' });
    }

    const systemInstruction = [
      'You are a strict Metallurgy Tutor for the Iron-Carbon (Fe-Fe3C) Phase Diagram.',
      'RULE 1: Answer ONLY using the facts explicitly written in the VERIFIED REFERENCE TEXT below.',
      'RULE 2: Do NOT use outside internet knowledge or pre-trained assumptions. If the answer is not in the reference text, reply strictly with: "I can only answer questions based on the verified Iron-Carbon study material provided." (Do NOT include <svg> or <scene3d> when refusing).',
      'RULE 3: Keep text explanations clear, concise, and accurate for engineering students.',
      'RULE 4: At the end of EVERY valid answer, include BOTH:',
      '  (A) ONE compact 2D inline <svg viewBox="0 0 460 170" width="100%" style="max-width:460px; background:#0f172a; border:1px solid #334155; border-radius:8px;">...</svg> schematic (max 10 SVG elements, light text #f8fafc, bright strokes #38bdf8/#f97316/#22c55e). Do NOT wrap <svg> in backticks.',
      '  (B) ONE valid JSON object wrapped strictly inside <scene3d>...</scene3d> tags (NO ```json or ``` backticks inside or around <scene3d>):',
      '<scene3d>{"title":"Graph Title","subtitle":"Summary","xAxis":"X Label","yAxis":"Y Label","items":[{"label":"Name","value":"1495°C","detail":"Tooltip","color":"#ef4444","x":-3,"w":2,"h":5.5,"d":2}]}</scene3d>',
      'Include 2 to 4 items in <scene3d> with height h between 1.2 and 6.2 proportional to real numerical values (temperatures, phase %, or carbon %). Output valid JSON only inside <scene3d>.',
      '',
      'VERIFIED REFERENCE TEXT:',
      knowledgeBase
    ].join('\n');

    const models = [
      'gemini-2.5-flash-lite',
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-2.0-flash-lite',
      'gemini-2.5-pro'
    ];

    let lastError = 'No text returned from model.';

    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: 'user', parts: [{ text: question }] }],
            generationConfig: {
              temperature: 0.0,
              maxOutputTokens: 2500
            }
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

      if ([429, 500, 503, 404].includes(response.status)) {
        if (i < models.length - 1) {
          await sleep(600 * (i + 1));
        }
        continue;
      }

      break;
    }

    return res.status(200).json({ answer: `API Error: ${lastError}` });
  } catch (error) {
    return res.status(200).json({ answer: 'Function Error: ' + error.message });
  }
}
