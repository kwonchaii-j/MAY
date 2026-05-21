import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables (.env files will be loaded automatically in dev/prod)
dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parsing with a 10MB limit for base64 clothing uploads
app.use(express.json({ limit: '10mb' }));

// Lazy check/setup for Gemini client to prevent crashing on boot if key is temporarily absent
let ai: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("⚠️ Warning: GEMINI_API_KEY is not defined in the environment variables.");
    }
    ai = new GoogleGenAI({
      apiKey: apiKey || "dummy_key_to_prevent_failed_init",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// ----------------------------------------------------
// API 1: AI Closet Item Analyzer (종류, 계절, 소재, 태그 정보 자동 분석)
// ----------------------------------------------------
app.post('/api/gemini/analyze-item', async (req, res) => {
  try {
    const { description, imageBase64, imageMime } = req.body;
    const client = getGeminiClient();

    if (!process.env.GEMINI_API_KEY) {
      return res.status(200).json({
        success: false,
        error: "API_KEY_MISSING",
        message: "Gemini API 키가 없어 로컬 스마트 매커니즘으로 대체되었습니다.",
        analyzed: {
          name: description || "새로운 내 옷",
          category: "top",
          seasons: ["사계절"],
          color: "모노톤",
          colorHex: "#e2e8f0",
          material: "기본 면",
          style: "이지 캐주얼",
          memo: "Gemini API 키를 등록하면 AI가 정교한 맞춤 코디 및 자동 태깅을 지원합니다!"
        }
      });
    }

    const systemPrompt = `
      당신은 전문 패션 카운셀러 및 디지털 옷장 큐레이터입니다.
      사용자가 등록하고자 하는 옷의 특징(또는 사진)을 보고, 카테고리, 계절, 컬러 및 헥스코드, 소재, 코디 스타일 팁을 완벽한 JSON 형식으로 추천해야 합니다.
      
      반드시 다음과 같은 JSON 스키마 구조로 대답해 주세요:
      {
        "name": "입력값과 어울리는 깔끔한 한국어 의류 명칭",
        "category": "top"(상의) | "bottom"(하의) | "outer"(아우터) | "dress"(원피스) | "shoes"(신발) | "accessory"(잡화/소품) 중 하나 리턴,
        "seasons": ["봄", "여름", "가을", "겨울", "사계절"] 중 어울리는 계절들의 배열,
        "color": "차분한 네이비", "크림 아이보리", "딥 플럼" 등 어울리는 한국어 색상 명칭,
        "colorHex": 색상을 렌더링하기에 적합한 Hex 컬러코드 예: "#1a2a4a",
        "material": "코튼", "울", "리넨", "가죽", "시폰", "트위드" 등 소재 명칭,
        "style": "클래식 포멀", "이지 캐주얼", "러블리 페미닌", "스트릿 에지", "젠틀 미니멀" 등 스타일 1개,
        "memo": "이 옷은 어떠어떠한 팬츠와 매치했을 때 가장 예쁘며, 데일리용이나 격식있는 미팅 테이블에 제격입니다."와 같이 옷에 대한 전문가 스타일 가이드라인 (2줄 요약)
      }
    `;

    const contents: any[] = [];
    if (imageBase64 && imageMime) {
      contents.push({
        inlineData: {
          data: imageBase64,
          mimeType: imageMime
        }
      });
    }

    contents.push({
      text: description ? `사용자 입력 설명: "${description}". 제공한 옷 정보를 분석하여 위 가이드에 맞는 완벽한 패션 메타데이터 JSON을 도출해주세요.` : "이미지를 분석하여 알맞은 의류 메타데이터 JSON을 추출해주세요."
    });

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ["name", "category", "seasons", "color", "colorHex", "material", "style", "memo"],
          properties: {
            name: { type: Type.STRING },
            category: { 
              type: Type.STRING,
              description: "top, bottom, outer, dress, shoes, accessory 중 무조건 하나" 
            },
            seasons: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            color: { type: Type.STRING },
            colorHex: { type: Type.STRING },
            material: { type: Type.STRING },
            style: { type: Type.STRING },
            memo: { type: Type.STRING }
          }
        }
      }
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText.trim());

    res.json({
      success: true,
      analyzed: data
    });

  } catch (err: any) {
    console.error("Error analyzing item:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------------------------------------
// API 2: AI Stylist & Recommendation (내 옷 목록 중 코디네이션 조합 추천)
// ----------------------------------------------------
app.post('/api/gemini/recommend-outfit', async (req, res) => {
  try {
    const { items, reqPrompt } = req.body; // items: ClothingItem[]
    const client = getGeminiClient();

    if (!process.env.GEMINI_API_KEY) {
      return res.status(200).json({
        success: false,
        error: "API_KEY_MISSING",
        message: "Gemini API 키가 설정되지 않아 지능형 매칭 엔진을 호출할 수 없습니다."
      });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, error: "보유하신 옷 목록이 비어있습니다." });
    }

    const closetDescription = items.map((item: any, idx: number) => {
      return `[ID: ${item.id}] ${item.name} (종류: ${item.category}, 계절: ${item.seasons.join(',')}, 색상: ${item.color}, 소재: ${item.material}, 무드: ${item.style})`;
    }).join('\n');

    const systemPrompt = `
      당신은 친절하고 트렌디한 옷장의 퍼스널 쇼퍼 겸 스타일리스트입니다.
      사용자가 가진 의상 정보 리스트 리스트를 면밀하게 분석해서 최적의 '스타일 조합'을 **최대 3개** 제시해주세요.
      
      각 조합은 반드시 사용자의 옷 ID 실젯값들을 매칭하여 추천해야 합니다.
      반드시 다음과 같은 정교한 JSON 형식을 따르십시오:
      {
        "recommendations": [
          {
            "name": "금요일 직장인 에센셜 미니멀룩",
            "itemIds": ["상의아이템ID", "하의아이템ID", "아우터아이템ID"],
            "vibe": "모던 오피스, 단정함",
            "commentary": "블랙 코튼 팬츠와 바닐라 셔츠의 무채색 대조에 트렌치코트를 얹으면 우아하면서도 군더더기 없는 출근 패션이 됩니다. 깔끔한 로퍼를 매치해보세요."
          }
        ]
      }
      
      [매우 중요 주의조항]:
      1. 'itemIds' 리스트안에 들어가는 값들은 반드시 제공된 옷 정보 목록의 ID 실젯값이어야 합니다. 없는 ID를 임의로 창조하지 마십시오.
      2. 세트에 상의-하의 혹은 원피스 위주 등 어색하지 않은 매칭이 되도록 하십시오.
      3. 설명은 여성 타겟(또는 미니멀 트렌드세터)의 감성을 저격하는 친근하고 단정하며 설득력 있는 문체로 3줄 이내 작성을 부탁드립니다.
    `;

    const userQuery = `
      지금 사용자 옷장에 있는 리스트는 다음과 같습니다:
      ${closetDescription}
      
      사용자의 특별 코디 요청 사항: "${reqPrompt || '전체 옷장을 활용하여 예쁜 스타일 제안해줘'}"
      
      이 목록에서 최고의 매칭 셋트들을 엄선해서 JSON 형식으로 분석 응답해주세요.
    `;

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userQuery,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ["recommendations"],
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["name", "itemIds", "vibe", "commentary"],
                properties: {
                  name: { type: Type.STRING },
                  itemIds: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  vibe: { type: Type.STRING },
                  commentary: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText.trim());

    res.json({
      success: true,
      recommendations: data.recommendations
    });

  } catch (err: any) {
    console.error("Error recommending outfits:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------------------------------------
// Mounting Vite or Static Files
// ----------------------------------------------------
async function setupVite() {
  if (process.env.NODE_ENV !== 'production') {
    // Dynamically import Vite only during development
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Serving production static built assets.");
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening at http://localhost:${PORT}`);
  });
}

setupVite();
