import { GoogleGenAI, Type } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY environment variable is missing.' },
        { status: 500 }
      );
    }

    const { prompt, category, selectedNode } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const systemInstruction = `You are VectorLab Make AI, an expert vector UI/UX designer assistant embedded inside VectorLab.
Your task is to convert natural language prompt into a structured VectorLab JSON component representation.

Guidelines for generated UI node:
- Root node MUST be a FRAME with high visual quality, balanced padding, crisp typography, and modern color palette.
- Use 'layoutMode': 'HORIZONTAL' or 'VERTICAL' for auto-layout frames with 'itemSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'.
- Use 'cornerRadius' for buttons, cards, and badges.
- Node types supported: 'FRAME', 'RECTANGLE', 'ELLIPSE', 'TEXT', 'IMAGE'.
- Use modern hex colors or gradients (e.g., "linear-gradient(135deg, #1e293b, #0f172a)").
- Provide clear layer names (e.g., 'Hero Container', 'CTA Button', 'Feature Card', 'Avatar Circle', 'Badge Label').
- Width and Height should be reasonable (e.g. Card: width 380 height 240, Full Screen Frame: width 960 height 600, Button: width 140 height 42).
- If the user provides a selectedNode context, modify or expand it according to the prompt request.

Return ONLY valid JSON matching the VectorNode format.`;

    const userPrompt = `Generate a UI component or screen for: "${prompt}".
${category ? `Category: ${category}.` : ''}
${selectedNode ? `Existing Node Context to iterate on: ${JSON.stringify(selectedNode)}` : ''}

Output a single root VectorNode object in JSON format.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            type: { type: Type.STRING },
            x: { type: Type.NUMBER },
            y: { type: Type.NUMBER },
            width: { type: Type.NUMBER },
            height: { type: Type.NUMBER },
            rotation: { type: Type.NUMBER },
            opacity: { type: Type.NUMBER },
            visible: { type: Type.BOOLEAN },
            locked: { type: Type.BOOLEAN },
            fill: { type: Type.STRING },
            stroke: { type: Type.STRING },
            strokeWidth: { type: Type.NUMBER },
            cornerRadius: { type: Type.NUMBER },
            layoutMode: { type: Type.STRING },
            paddingTop: { type: Type.NUMBER },
            paddingRight: { type: Type.NUMBER },
            paddingBottom: { type: Type.NUMBER },
            paddingLeft: { type: Type.NUMBER },
            itemSpacing: { type: Type.NUMBER },
            children: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  type: { type: Type.STRING },
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                  width: { type: Type.NUMBER },
                  height: { type: Type.NUMBER },
                  rotation: { type: Type.NUMBER },
                  opacity: { type: Type.NUMBER },
                  visible: { type: Type.BOOLEAN },
                  locked: { type: Type.BOOLEAN },
                  fill: { type: Type.STRING },
                  stroke: { type: Type.STRING },
                  strokeWidth: { type: Type.NUMBER },
                  cornerRadius: { type: Type.NUMBER },
                  layoutMode: { type: Type.STRING },
                  paddingTop: { type: Type.NUMBER },
                  paddingRight: { type: Type.NUMBER },
                  paddingBottom: { type: Type.NUMBER },
                  paddingLeft: { type: Type.NUMBER },
                  itemSpacing: { type: Type.NUMBER },
                  textContent: { type: Type.STRING },
                  fontSize: { type: Type.NUMBER },
                  fontWeight: { type: Type.NUMBER },
                  fontFamily: { type: Type.STRING },
                  color: { type: Type.STRING },
                  textAlign: { type: Type.STRING },
                  imageUrl: { type: Type.STRING },
                  children: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING },
                        type: { type: Type.STRING },
                        x: { type: Type.NUMBER },
                        y: { type: Type.NUMBER },
                        width: { type: Type.NUMBER },
                        height: { type: Type.NUMBER },
                        rotation: { type: Type.NUMBER },
                        opacity: { type: Type.NUMBER },
                        visible: { type: Type.BOOLEAN },
                        locked: { type: Type.BOOLEAN },
                        fill: { type: Type.STRING },
                        stroke: { type: Type.STRING },
                        strokeWidth: { type: Type.NUMBER },
                        cornerRadius: { type: Type.NUMBER },
                        textContent: { type: Type.STRING },
                        fontSize: { type: Type.NUMBER },
                        fontWeight: { type: Type.NUMBER },
                        fontFamily: { type: Type.STRING },
                        color: { type: Type.STRING },
                      },
                    },
                  },
                },
              },
            },
          },
          required: ['name', 'type', 'width', 'height'],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      return NextResponse.json({ error: 'No content generated' }, { status: 500 });
    }

    const generatedNode = JSON.parse(jsonText);

    // Sanitize and ensure proper defaults & unique IDs
    const sanitizeNode = (node: any, idx = 1): any => {
      const id = node.id || `ai-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`;
      return {
        id,
        name: node.name || 'AI Component',
        type: node.type || 'FRAME',
        x: node.x ?? 0,
        y: node.y ?? 0,
        width: node.width || 320,
        height: node.height || 200,
        rotation: node.rotation || 0,
        opacity: node.opacity ?? 1,
        visible: node.visible ?? true,
        locked: node.locked ?? false,
        fill: node.fill || (node.type === 'TEXT' ? 'transparent' : '#1e293b'),
        stroke: node.stroke,
        strokeWidth: node.strokeWidth,
        cornerRadius: node.cornerRadius ?? (node.type === 'FRAME' ? 12 : 0),
        layoutMode: node.layoutMode || 'NONE',
        paddingTop: node.paddingTop ?? 12,
        paddingRight: node.paddingRight ?? 12,
        paddingBottom: node.paddingBottom ?? 12,
        paddingLeft: node.paddingLeft ?? 12,
        itemSpacing: node.itemSpacing ?? 8,
        textContent: node.textContent,
        fontSize: node.fontSize || 14,
        fontWeight: node.fontWeight || 500,
        fontFamily: node.fontFamily || 'Inter',
        color: node.color || '#ffffff',
        textAlign: node.textAlign || 'left',
        imageUrl: node.imageUrl,
        children: Array.isArray(node.children)
          ? node.children.map((c: any, i: number) => sanitizeNode(c, i + 1))
          : [],
      };
    };

    const sanitized = sanitizeNode(generatedNode);

    return NextResponse.json({ node: sanitized });
  } catch (err: any) {
    console.error('Gemini VectorLab Make Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to generate UI component' },
      { status: 500 }
    );
  }
}
