import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize Gemini API client if API key is present
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = apiKey ? new GoogleGenAI({ apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } }) : null;

  // API endpoint for AI export brief generation
  app.post('/api/generate-brief', async (req, res) => {
    try {
      const { inputType, content, targetMarkets } = req.body;

      if (!ai) {
        // Fallback deterministic brief generation if no Gemini API key
        return res.json({ success: true, mode: 'fallback', brief: generateDeterministicBrief(inputType, content, targetMarkets) });
      }

      const prompt = `You are an expert B2B export strategist and trade advisor for Western wholesale buyers, retail chains, and D2C brand founders. 
Analyze the following supplier storefront data and generate a comprehensive, highly polished B2B export brief & buyer pitch.

Input Type: ${inputType}
Storefront/Catalog Content:
${content}

Target Export Markets: ${(targetMarkets || ['USA']).join(', ')}

Return valid JSON adhering strictly to this structure:
{
  "companyName": "Extracted or inferred exporter company name",
  "headline": "Punchy professional headline for wholesale buyers",
  "exporterPitch": "Compelling 2-sentence pitch written for Western wholesale buyers & D2C founders, avoiding keyword spam.",
  "heroSkus": [
    {
      "name": "Product Name",
      "spec": "Key spec, material, or grade",
      "moq": "e.g., 300 pcs",
      "fobPriceUsd": "$X.XX - $Y.YY",
      "leadTime": "e.g., 15-20 days"
    }
  ],
  "complianceTags": ["IEC", "GST", "ISO 9001", "GOTS", "OEKO-TEX", "CE", "RoHS", "Alibaba Trade Assurance"],
  "idealBuyerProfile": {
    "targetTitles": ["Sourcing Director", "Head of Procurement", "D2C Founder"],
    "companySize": "e.g., 50-500 employees / $5M-$50M revenue",
    "orderVolume": "e.g., 1,000 - 10,000 units per quarter"
  },
  "shippingLogistics": {
    "portOfDispatch": "e.g., JNPT Mumbai / Pune ICD",
    "incoterms": "FOB / CIF",
    "samplePolicy": "Available within 5-7 days"
  }
}`;

      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        system_instruction: 'You are ExportBridge AI trade intelligence engine. Return ONLY valid JSON matching the requested schema.',
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              companyName: { type: 'string' },
              headline: { type: 'string' },
              exporterPitch: { type: 'string' },
              heroSkus: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    spec: { type: 'string' },
                    moq: { type: 'string' },
                    fobPriceUsd: { type: 'string' },
                    leadTime: { type: 'string' },
                  },
                  required: ['name', 'spec', 'moq', 'fobPriceUsd', 'leadTime'],
                },
              },
              complianceTags: {
                type: 'array',
                items: { type: 'string' },
              },
              idealBuyerProfile: {
                type: 'object',
                properties: {
                  targetTitles: { type: 'array', items: { type: 'string' } },
                  companySize: { type: 'string' },
                  orderVolume: { type: 'string' },
                },
                required: ['targetTitles', 'companySize', 'orderVolume'],
              },
              shippingLogistics: {
                type: 'object',
                properties: {
                  portOfDispatch: { type: 'string' },
                  incoterms: { type: 'string' },
                  samplePolicy: { type: 'string' },
                },
                required: ['portOfDispatch', 'incoterms', 'samplePolicy'],
              },
            },
            required: ['companyName', 'headline', 'exporterPitch', 'heroSkus', 'complianceTags', 'idealBuyerProfile', 'shippingLogistics'],
          },
        },
        store: false,
      });

      const responseText = interaction.output_text?.trim() || '{}';
      const briefData = JSON.parse(responseText);
      return res.json({ success: true, mode: 'ai', brief: briefData });

    } catch (error: any) {
      console.error('Gemini brief generation error:', error);
      const fallback = generateDeterministicBrief(req.body.inputType, req.body.content, req.body.targetMarkets);
      return res.json({ success: true, mode: 'fallback-on-error', error: error.message, brief: fallback });
    }
  });

  function generateDeterministicBrief(inputType: string, content: string, targetMarkets: string[]) {
    const isBrass = content.toLowerCase().includes('brass') || content.toLowerCase().includes('cnc') || content.toLowerCase().includes('pune');
    if (isBrass) {
      return {
        companyName: "Pune Precision Brass Exporters Pvt. Ltd.",
        headline: "ISO 9001 Certified Precision CNC Brass Fittings & Electrical Components",
        exporterPitch: "Direct manufacturer supplying high-tolerance CNC brass machined parts, cable glands, and pneumatic fittings to Tier-1 industrial distributors across Europe and the UK with strict RoHS compliance.",
        heroSkus: [
          { name: "CNC Machined Brass Cable Glands (M20-M63)", spec: "IS/BS/NPT Thread, Nickel Plated", moq: "1,000 pcs", fobPriceUsd: "$1.40 - $3.20", leadTime: "18-22 days" },
          { name: "Precision Brass Pneumatic Push Fittings", spec: "Working pressure up to 20 bar", moq: "2,000 pcs", fobPriceUsd: "$0.85 - $2.10", leadTime: "15-20 days" },
          { name: "Custom OEM Brass Terminal Blocks", spec: "CuZn39Pb3 / C38500 alloy", moq: "1,000 pcs", fobPriceUsd: "$1.20 - $4.90", leadTime: "25 days" }
        ],
        complianceTags: ["ISO 9001:2015", "RoHS", "CE Certified", "IEC", "GST Registered", "Alibaba Trade Assurance"],
        idealBuyerProfile: {
          targetTitles: ["Director of Procurement", "Senior Sourcing Manager", "Industrial Hardware Distributor"],
          companySize: "100 - 1,000 employees / $10M-$100M revenue",
          orderVolume: "5,000 - 50,000 units per quarter"
        },
        shippingLogistics: {
          portOfDispatch: "JNPT Mumbai / ICD Pune",
          incoterms: "FOB / CIF / DDP available",
          samplePolicy: "Free samples dispatched via DHL/FedEx within 48 hours"
        }
      };
    } else {
      return {
        companyName: "Mumbai Organic Cotton Apparel Co.",
        headline: "GOTS & OEKO-TEX Certified 100% Organic Cotton Sustainable Garments",
        exporterPitch: "Vertical manufacturer of premium organic cotton loungewear, knit tees, and baby garments supplying conscious D2C brands across USA, UK, and the EU with ethical supply chain transparency.",
        heroSkus: [
          { name: "100% Organic Cotton Heavyweight Oversized Tee", spec: "240 GSM Combed Ring-Spun", moq: "300 pcs / color", fobPriceUsd: "$6.80 - $9.50", leadTime: "21 days" },
          { name: "Sustainable French Terry Lounge Hoodie", spec: "380 GSM Organic Cotton Fleece", moq: "300 pcs", fobPriceUsd: "$12.50 - $16.80", leadTime: "25 days" },
          { name: "Organic Cotton Ribbed Tank Top", spec: "190 GSM Elastane blend", moq: "500 pcs", fobPriceUsd: "$4.20 - $6.10", leadTime: "18 days" }
        ],
        complianceTags: ["GOTS Certified", "OEKO-TEX Standard 100", "Fair Trade Sourcing", "IEC", "GST", "Alibaba Trade Assurance"],
        idealBuyerProfile: {
          targetTitles: ["D2C Brand Founder", "Head of Product Development", "Sustainable Apparel Buyer"],
          companySize: "10 - 250 employees / $1M-$25M revenue",
          orderVolume: "1,000 - 15,000 units per collection"
        },
        shippingLogistics: {
          portOfDispatch: "JNPT Nhava Sheva, Mumbai",
          incoterms: "FOB / Air Express / DDP",
          samplePolicy: "Proto samples ready in 7 days via express courier"
        }
      };
    }
  }

  // Create Vite server in middleware mode
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
