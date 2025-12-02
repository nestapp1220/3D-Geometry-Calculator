
import { GoogleGenAI } from "@google/genai";
import { ShapeType, Language } from "../types";

export const explainMath = async (radius: number, height: number, shape: ShapeType, apiKey: string, lang: Language): Promise<string> => {
  const isJa = lang === 'ja';

  if (!apiKey) {
    return isJa 
      ? "APIキーが設定されていません。鍵アイコンをクリックしてAPIキーを設定してください。"
      : "API Key is missing. Please click the lock icon to set up your API key.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    let shapeName = '';
    let formulas = '';

    switch(shape) {
      case 'sphere':
        shapeName = isJa ? '球体' : 'Sphere';
        formulas = `- Volume: V = (4/3)πr³\n- Surface Area: S = 4πr²`;
        break;
      case 'hemisphere':
        shapeName = isJa ? '半球' : 'Hemisphere';
        formulas = `- Volume: V = (2/3)πr³\n- Surface Area: S = 3πr² (Curved surface 2πr² + Base πr²)`;
        break;
      case 'cylinder':
        shapeName = isJa ? '円柱' : 'Cylinder';
        formulas = `- Volume: V = πr²h\n- Surface Area: S = 2πr(r + h)`;
        break;
      case 'cone':
        shapeName = isJa ? '円錐' : 'Cone';
        formulas = `- Volume: V = (1/3)πr²h\n- Surface Area: S = πr(r + l) where l = √(r² + h²)`;
        break;
    }

    const params = (shape === 'cylinder' || shape === 'cone') 
      ? `r = ${radius}, h = ${height}` 
      : `r = ${radius}`;

    const instructions = isJa
      ? `
      あなたは数学の先生です。${params} の${shapeName}の体積と表面積の求め方を日本語で解説してください。
      
      以下の公式を使用します:
      ${formulas}
      
      要件:
      - 値の代入から計算過程をステップごとに示してください。
      - 分数の約分を明確に示してください。
      - 円錐の場合は母線 l の計算も含めてください。
      - 最終的な答えは π を含む分数（または整数）の形と、小数の近似値の両方を示してください。
      - 数式はLaTeX形式 ($...$) や読みやすい形式で記述してください。
      - 親しみやすく、しかし簡潔に説明してください。
      `
      : `
      You are a helpful math tutor. Explain how to calculate the volume and surface area of a ${shapeName} with ${params} in English.
      
      Use these formulas:
      ${formulas}
      
      Requirements:
      - Show the step-by-step calculation, starting with substitution.
      - Show fraction simplification clearly.
      - For Cone, include the calculation of the slant height l.
      - Provide the final answer in terms of π (exact fraction) and the decimal approximation.
      - Use markdown/LaTeX for math equations.
      - Be concise but clear.
      `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: instructions,
      config: {
        temperature: 0.2,
      }
    });

    return response.text || (isJa ? "解説を生成できませんでした。" : "Could not generate explanation.");
  } catch (error: any) {
    console.error("AI Error:", error);
    if (error.message?.includes('API key') || error.toString().includes('403')) {
        throw new Error('INVALID_KEY');
    }
    return isJa 
      ? "AI解説の生成中にエラーが発生しました。しばらく待ってから再試行してください。"
      : "An error occurred while generating the explanation. Please try again later.";
  }
};
