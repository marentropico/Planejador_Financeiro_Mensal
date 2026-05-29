import { GoogleGenAI, Type } from "@google/genai";
import { EntryType } from '../types';

export interface AiCommand {
    action: 'ADD' | 'REMOVE';
    type: EntryType;
    category_name: string;
    amount: number;
    description?: string; // A specific name for the entry (e.g., 'Netflix Subscription')
    date?: string; // For ADD actions
    installments?: number; // For recurring ADD
    description_to_match?: string; // For REMOVE actions
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const responseSchema = {
    type: Type.ARRAY,
    description: "Uma lista de comandos financeiros para executar.",
    items: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          enum: ["ADD", "REMOVE"],
          description: "A ação a ser realizada."
        },
        type: {
          type: Type.STRING,
          enum: [EntryType.ENTRADA, EntryType.SAIDA],
          description: "O tipo de lançamento."
        },
        category_name: {
          type: Type.STRING,
          description: "O nome da categoria. Se não existir, será criada."
        },
        amount: {
          type: Type.NUMBER,
          description: "O valor do lançamento. Para parcelamentos, este é o valor total da compra."
        },
        description: {
            type: Type.STRING,
            description: "Uma descrição curta e clara para o lançamento, extraída do prompt (ex: 'Aluguel', 'Show do Coldplay'). É usado para nomear o lançamento. Essencial para remoções futuras."
        },
        date: {
          type: Type.STRING,
          description: "A data do lançamento (YYYY-MM-DD ou relativo como 'hoje'). Obrigatório para lançamentos únicos. Para lançamentos recorrentes, esta é a data de início."
        },
        installments: {
          type: Type.INTEGER,
          description: "O número de parcelas para um lançamento recorrente. Se for 1 ou ausente, é um lançamento único."
        },
        description_to_match: {
          type: Type.STRING,
          description: "Descrição específica para encontrar o lançamento recorrente a ser removido (ex: 'Aluguel')."
        }
      },
      required: ["action", "type", "category_name", "amount"]
    }
};

export const processFinancialPrompt = async (prompt: string): Promise<AiCommand[]> => {
    if (!process.env.API_KEY) {
        throw new Error("A chave da API do Google não foi configurada.");
    }

    const today = new Date().toISOString().slice(0, 10);
    const systemInstruction = `Você é um assistente financeiro para um aplicativo. Sua única tarefa é analisar o prompt do usuário e traduzi-lo em uma lista de comandos JSON, de acordo com o schema.
- **REGRA CRÍTICA: Identifique corretamente o tipo de transação. Esta é a regra mais importante.**
  - Use 'entrada' para receitas. Palavras-chave como 'salário', 'recebi', 'vendi', 'ganhei', 'bônus', 'depósito' DEVEM resultar em type: 'entrada'.
  - Use 'saida' para despesas. Palavras-chave como 'gastei', 'comprei', 'paguei', 'conta de', 'assinatura', 'saque' DEVEM resultar em type: 'saida'.
- Para cada lançamento 'ADD', gere um 'description' curto e claro (ex: 'Assinatura Spotify', 'Salário', 'Aluguel'). Isso é CRUCIAL para que o usuário possa remover o item depois.
- Se o usuário mencionar uma categoria que não parece padrão (ex: 'Netflix', 'Academia'), use esse nome no campo 'category_name'. Se a descrição for sobre uma categoria (ex: 'gasto com alimentação'), use 'Alimentação' como categoria e a descrição específica (ex: 'Almoço no restaurante') no campo 'description'.
- Para datas, interprete termos relativos como 'hoje', 'ontem', 'amanhã', 'mês que vem' e converta-os para o formato YYYY-MM-DD. A data de hoje é ${today}.
- Se o usuário mencionar 'parcelas', 'vezes' ou 'meses', preencha o campo 'installments'. O 'amount' deve ser o valor total da compra, não o da parcela.
- Para remoções, a ação deve ser 'REMOVE' e o campo 'description_to_match' deve conter a descrição do item a ser removido (ex: 'Aluguel', 'Spotify'). A remoção se aplica ao item correspondente, seja ele único ou uma série de parcelas.
- Responda APENAS com o JSON.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        });

        const jsonText = response.text.trim();
        const commands = JSON.parse(jsonText);
        
        // Basic validation
        if (!Array.isArray(commands)) {
            throw new Error("A resposta da IA não é uma lista de comandos válida.");
        }

        return commands as AiCommand[];

    } catch (error: any) {
        console.error("Erro ao processar o prompt com a IA:", error);
        if (error.message.includes('JSON')) {
             throw new Error("A IA retornou um formato inválido. Tente ser mais específico no seu pedido.");
        }
        throw new Error("Não foi possível entender o seu comando. Por favor, tente reformulá-lo.");
    }
};