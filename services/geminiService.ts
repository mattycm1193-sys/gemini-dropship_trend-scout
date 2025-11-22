import { GoogleGenAI, Chat } from "@google/genai";
import { Continent, ChatMessage, ProductProspect } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchProductNicheData = async (): Promise<Continent[]> => {
  const prompt = `You are a market research expert. Your task is to scrape the web to identify hot products and trending niches.
Your response MUST be a valid JSON object. Do not include any text before or after the JSON object, not even markdown markers like \`\`\`json.
The JSON object should be an array of continents.
Each continent object should have:
- 'name' (string): The continent name.
- 'countries' (array): An array of 3-4 diverse countries from that continent.

Each country object should have:
- 'name' (string): The country name.
- 'capital' (string): The capital city name.
- 'latitude' (number): Latitude of the capital.
- 'longitude' (number): Longitude of the capital.
- 'trendingNiches' (array): An array of the top 5 trending market niches in that country.

Each niche object in the 'trendingNiches' array should have:
- 'name' (string): The name of the niche.
- 'description' (string): A brief description of why this niche is currently 'hot'.
- 'products' (array of strings): An array of 2-3 of the most queried product examples within that niche.

The continents to include are North America, South America, Europe, Africa, Oceania, and Asia.
Use your web scraping capabilities to find real-time, up-to-date information.`;
  
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      tools: [{googleSearch: {}}],
      temperature: 0.2,
    },
  });

  // FIX: Handle potentially undefined response.text to prevent runtime errors.
  let jsonString = (response.text ?? '').trim();
    if (jsonString.startsWith('```json')) {
        jsonString = jsonString.slice(7, -3).trim();
    } else if (jsonString.startsWith('```')) {
        jsonString = jsonString.slice(3, -3).trim();
    }

  try {
    const data = JSON.parse(jsonString);
    return data as Continent[];
  } catch (e) {
    console.error("Failed to parse JSON response:", jsonString);
    throw new Error("Invalid JSON format from API");
  }
};

export const fetchTopQueriedProducts = async (countryName: string): Promise<string[]> => {
  const prompt = `Using real-time Google Search data, list the top 5 most queried commercial products in ${countryName} right now.
Your response MUST be a valid JSON array of strings. Do not include any text before or after the JSON object, not even markdown markers like \`\`\`json.
The JSON response should just be the array.
For example: ["Product A", "Product B", "Product C", "Product D", "Product E"]`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });
  
  // FIX: Handle potentially undefined response.text to prevent runtime errors.
  let jsonString = (response.text ?? '').trim();
  if (jsonString.startsWith('```json')) {
    jsonString = jsonString.slice(7, -3).trim();
  } else if (jsonString.startsWith('```')) {
    jsonString = jsonString.slice(3, -3).trim();
  }

  try {
    const data = JSON.parse(jsonString);
    if (Array.isArray(data) && data.every(item => typeof item === 'string')) {
        return data as string[];
    }
    throw new Error("API response is not an array of strings.");
  } catch (e) {
    console.error(`Failed to parse JSON for ${countryName}:`, jsonString, e);
    // Fallback if JSON is malformed but contains a list-like structure
    if (typeof jsonString === 'string' && jsonString.includes('\n')) {
        return jsonString.split('\n').map(s => s.replace(/^- /, '').trim()).filter(Boolean);
    }
    throw new Error("Invalid format from API. Expected a JSON array of strings.");
  }
};

export const fetchDropshippingProspects = async (countryName: string, nicheName: string, products: string[]): Promise<ProductProspect[]> => {
      const productList = products.join(', ');
      const prompt = `You are a dropshipping sourcing expert. For the niche "${nicheName}" in the country "${countryName}", find potential dropshipping suppliers for the following products: ${productList}.
      
      For each product, list 1-2 potential suppliers. These can be well-known platforms like AliExpress, Alibaba, CJdropshipping, or local manufacturers/distributors if applicable to ${countryName}.
      
      Your response MUST be a valid JSON object. Do not include any text before or after the JSON object, not even markdown markers.
      The JSON object should be an array of objects, where each object represents a product and has the following structure:
      - 'productName' (string): The name of the product.
      - 'suppliers' (array): An array of supplier objects.
      
      Each supplier object must have:
      - 'name' (string): The supplier's name or store name.
      - 'website' (string): A full, valid URL to the supplier's website or storefront.
      - 'notes' (string): Brief, helpful notes (e.g., "Good for beginners", "Specializes in this category", "Fast shipping options to ${countryName}").
      
      Example for one product:
      {
        "productName": "${products[0]}",
        "suppliers": [
          {
            "name": "Example Supplier Store on AliExpress",
            "website": "https://www.aliexpress.com/store/12345",
            "notes": "Offers automated order fulfillment and has good reviews."
          }
        ]
      }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          tools: [{googleSearch: {}}],
        },
      });

      // FIX: Handle potentially undefined response.text to prevent runtime errors.
      let jsonString = (response.text ?? '').trim();
      if (jsonString.startsWith('```json')) {
        jsonString = jsonString.slice(7, -3).trim();
      } else if (jsonString.startsWith('```')) {
        jsonString = jsonString.slice(3, -3).trim();
      }

      try {
        const data = JSON.parse(jsonString);
        return data as ProductProspect[];
      } catch (e) {
        console.error(`Failed to parse JSON for dropshipping prospects:`, jsonString, e);
        throw new Error("Invalid JSON format from API for dropshipping prospects.");
      }
    };


let chat: Chat | null = null;

const getChatInstance = (): Chat => {
    if (!chat) {
        chat = ai.chats.create({
            model: 'gemini-3-pro-preview',
            config: {
                systemInstruction: 'You are an expert market analyst and business consultant. Provide insightful, concise, and actionable advice. Format your responses with markdown for readability.',
            },
        });
    }
    return chat;
}

export const sendMessageToChatbot = async (message: string, history: ChatMessage[]): Promise<string> => {
    const chatInstance = getChatInstance();
    // While the SDK can maintain history, we can also pass it for stateless-like calls if needed, though here we'll rely on the instance's state.
    // For a new message, we can just send it.
    
    try {
        const response = await chatInstance.sendMessage({ message });
        // FIX: Handle potentially undefined response.text to match the function's return type.
        return response.text ?? "Sorry, I couldn't generate a response.";
    } catch (error) {
        console.error("Chatbot API error:", error);
        return "Sorry, I encountered an error. Please try again.";
    }
};