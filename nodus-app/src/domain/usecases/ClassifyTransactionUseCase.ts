import { Transaction, ClassificationRule, NubankCSVRow, TransactionType } from '../entities';

interface DefaultRule {
  patterns: string[];
  categoryId: string;
  isInvestment?: boolean;
  type?: TransactionType;
}

const DEFAULT_RULES: DefaultRule[] = [
  // ─── 1. Investimentos ──────────────────────────────────────────────────────
  {
    patterns: ['aplicação rdb', 'aplicacao rdb', 'aplicação cdb', 'aplicacao cdb', 'investimento', 'aplicacao', 'aplicação'],
    categoryId: 'cat_investimentos',
    isInvestment: true,
    type: 'investment',
  },
  {
    patterns: ['resgate rdb', 'resgate cdb', 'resgate nubank', 'resgate'],
    categoryId: 'cat_investimentos',
    isInvestment: true,
    type: 'investment',
  },
  
  // ─── 2. Fatura do Cartão ───────────────────────────────────────────────────
  {
    patterns: ['pagamento de fatura', 'pagamento fatura', 'fatura bradesco', 'fatura nubank', 'fatura itau', 'fatura santander'],
    categoryId: 'cat_fatura',
  },
  
  // ─── 3. Contas (Mensalidades & Serviços Públicos) ───────────────────────────
  {
    patterns: ['pagamento de boleto', 'boleto efetuado', 'cemig', 'copasa', 'sabesp', 'enel', 'light', 'alares', 'vivo', 'claro', 'tim', 'oi pagamentos', 'telecom'],
    categoryId: 'cat_contas',
  },
  {
    patterns: ['spotify', 'netflix', 'disney', 'hbo', 'amazon prime', 'prime video', 'apple tv', 'youtube premium', 'google storage', 'cloud', 'icloud', 'microsoft'],
    categoryId: 'cat_contas',
  },
  {
    patterns: ['ifood club', 'clube ifood', 'ifd*ifood club'],
    categoryId: 'cat_contas',
  },
  
  // ─── 4. Educação ───────────────────────────────────────────────────────────
  {
    patterns: ['cartorio', 'cartório'],
    categoryId: 'cat_educacao',
  },
  {
    patterns: ['escola', 'faculdade', 'universidade', 'curso', 'inglês', 'ingles', 'idioma', 'idiomas', 'udemy', 'fgv', 'senac'],
    categoryId: 'cat_educacao',
  },
  
  // ─── 5. Saúde ──────────────────────────────────────────────────────────────
  {
    patterns: ['farmacia', 'farmácia', 'drogaria', 'drogasil', 'raia', 'natus farma', 'pague menos'],
    categoryId: 'cat_saude',
  },
  {
    patterns: ['hospital', 'clinica', 'clínica', 'medico', 'médico', 'dentista', 'nutricionista', 'exame', 'laboratorio', 'laboratório', 'psicologo', 'psicólogo', 'doutor'],
    categoryId: 'cat_saude',
  },
  {
    patterns: ['academia', 'smartfit', 'bluefit', 'crossfit', 'gympass'],
    categoryId: 'cat_saude',
  },
  
  // ─── 6. Pessoal / Beleza ───────────────────────────────────────────────────
  {
    patterns: ['barbearia', 'barbeiro', 'salão', 'salao', 'beleza', 'cabelo', 'manicure', 'depilação', 'depilacao', 'estética', 'estetica'],
    categoryId: 'cat_pessoal',
  },
  
  // ─── 7. Compras / Shopping (Verificado ANTES de Alimentação!) ───────────────
  {
    patterns: ['mercado livre', 'mercadolivre', 'americanas', 'lojas americanas', 'magalu', 'magazine luiza', 'casas bahia', 'pontofrio', 'ponto frio', 'shopee', 'aliexpress', 'amazon', 'shein', 'renner', 'riachuelo', 'c&a', 'cea', 'zara', 'hering', 'netshoes', 'centauro', 'decathlon'],
    categoryId: 'cat_compras',
  },
  
  // ─── 8. Alimentação ────────────────────────────────────────────────────────
  {
    patterns: ['ifd*', 'ifood', 'ifd ', 'mc donalds', 'mcdonald', 'burger king', 'subway', 'bob\'s', 'kfc', 'habib', 'spoleto', 'starbucks'],
    categoryId: 'cat_alimentacao',
  },
  {
    patterns: ['restaurante', 'lanchonete', 'pizzaria', 'hamburguer', 'hamburger', 'burguer', 'burger', 'sushi', 'churrasco', 'churrascaria', 'padaria', 'panificadora', 'confeitaria', 'cafeteria', 'sabor', 'gourmet', 'delicia', 'comida', 'comidas', 'alimento', 'alimentos', 'lanche', 'lanches'],
    categoryId: 'cat_alimentacao',
  },
  {
    patterns: ['supermercado', 'super mercado', 'mercado', 'minimercado', 'mini mercado', 'acougue', 'açougue', 'hortifruti', 'emporio', 'empório', 'feira', 'sacolão', 'sacolao', 'carrefour', 'pão de açúcar', 'pao de acucar', 'extra', 'assai', 'assaí', 'atacadão', 'atacadao', 'guanabara', 'mundial', 'dia %', 'super'],
    categoryId: 'cat_alimentacao',
  },
  {
    patterns: ['cobal', 'nardinho', 'maiolini', 'pereira'],
    categoryId: 'cat_alimentacao',
  },
  
  // ─── 9. Transporte ─────────────────────────────────────────────────────────
  {
    patterns: ['pg *99 ride', '99 pop', '99pop', '99 taxi', '99 tecnologia', '99negocia', '99 app', '99app', '99*', 'pg *99', '*99', 'dl *99', 'dl*99', 'transporte', 'motorista'],
    categoryId: 'cat_transporte',
  },
  {
    patterns: ['uber', 'cabify', 'gralha azul', 'mobilidade'],
    categoryId: 'cat_transporte',
  },
  {
    patterns: ['viacao', 'viação', 'onibus', 'ônibus', 'passagem', 'metrô', 'metro', 'trem', 'cbd bilhete digital', 'bilhete digital', 'bilhete'],
    categoryId: 'cat_transporte',
  },
  
  // ─── 10. Lazer ─────────────────────────────────────────────────────────────
  {
    patterns: ['zig *', 'ingresso', 'boliche', 'cinema', 'teatro', 'show', 'festa', 'balada', 'bacio di latte', 'sorvete', 'açai', 'acai', 'chocolates'],
    categoryId: 'cat_lazer',
  },
  {
    patterns: ['aluguel', 'alugel', 'condominio', 'condomínio'],
    categoryId: 'cat_moradia',
  },
];

const CATEGORY_NAMES: Record<string, string> = {
  cat_alimentacao: 'Alimentação',
  cat_transporte: 'Transporte',
  cat_moradia: 'Moradia',
  cat_contas: 'Contas',
  cat_lazer: 'Lazer',
  cat_saude: 'Saúde',
  cat_educacao: 'Educação',
  cat_compras: 'Compras/Shopping',
  cat_pessoal: 'Pessoal/Beleza',
  cat_fatura: 'Fatura Cartão',
  cat_investimentos: 'Investimentos',
  cat_outros: 'Outros',
};

export class ClassifyTransactionUseCase {
  execute(
    row: NubankCSVRow,
    learnedRules: ClassificationRule[]
  ): {
    categoryId: string;
    categoryName: string;
    isInvestment: boolean;
    type: TransactionType;
    status: 'classified' | 'pending_review';
  } {
    const description = row['Descrição'] || row.Descrição || '';
    const descLower = description.toLowerCase();
    const value = parseFloat(row.Valor.replace(',', '.'));
    const isIncome = value > 0;

    // Income
    if (isIncome) {
      if (descLower.includes('resgate rdb') || descLower.includes('resgate cdb')) {
        return {
          categoryId: 'cat_investimentos',
          categoryName: 'Investimentos',
          isInvestment: true,
          type: 'investment',
          status: 'classified',
        };
      }
      return {
        categoryId: 'cat_outros',
        categoryName: 'Outros',
        isInvestment: false,
        type: 'income',
        status: 'classified',
      };
    }

    // 1. Learned Rules
    const recipient = this.extractRecipientName(description);
    if (recipient) {
      const matchedRule = learnedRules.find(
        r => r.recipientName.toLowerCase() === recipient.toLowerCase()
      );
      if (matchedRule) {
        return {
          categoryId: matchedRule.categoryId,
          categoryName: matchedRule.categoryName,
          isInvestment: matchedRule.categoryId === 'cat_investimentos',
          type: 'expense',
          status: 'classified',
        };
      }
    }

    // 2. Default Rules
    for (const rule of DEFAULT_RULES) {
      const match = rule.patterns.some(p => descLower.includes(p.toLowerCase()));
      if (match) {
        return {
          categoryId: rule.categoryId,
          categoryName: CATEGORY_NAMES[rule.categoryId] ?? 'Outros',
          isInvestment: rule.isInvestment ?? false,
          type: rule.type ?? 'expense',
          status: 'classified',
        };
      }
    }

    // 3. Unclassified
    return {
      categoryId: 'cat_outros',
      categoryName: 'Outros',
      isInvestment: false,
      type: 'expense',
      status: 'pending_review',
    };
  }

  extractRecipientName(description: string): string {
    const pixMatch = description.match(/Transferência enviada pelo Pix\s*-\s*([^-]+)\s*-/i);
    if (pixMatch) {
      return pixMatch[1].trim();
    }
    return cleanEstablishmentName(description);
  }
}

export function cleanEstablishmentName(description: string): string {
  if (!description) return '';
  let cleaned = description.toUpperCase();

  // Remove common prefixes
  const prefixes = [
    /^COMPRA\s+ELETRONICA\s+/i,
    /^COMPRA\s+/i,
    /^PG\s*\*/i,
    /^PAG\s*\*/i,
    /^ZIG\s*\*/i,
    /^EBN\s*\*/i,
    /^DL\s*\*/i,
    /^TRANSFERÊNCIA\s+ENVIADA\s+PELO\s+PIX\s*-\s*/i,
    /^TRANSFERÊNCIA\s+RECEBIDA\s+PELO\s+PIX\s*-\s*/i,
  ];

  for (const prefix of prefixes) {
    cleaned = cleaned.replace(prefix, '');
  }

  // Remove dates (dd/mm or dd/mm/yyyy)
  cleaned = cleaned.replace(/\b\d{2}\/\d{2}(\/\d{2,4})?\b/g, '');

  // Remove installment counts (e.g. 1/3, 2 de 5)
  cleaned = cleaned.replace(/\b\d+X\d+\b/gi, '');
  cleaned = cleaned.replace(/\b\d+\s+DE\s+\d+\b/gi, '');

  // Remove long trailing numbers (typically transaction IDs)
  cleaned = cleaned.replace(/\b\d{4,}\b/g, '');

  // Remove common cities/states at the end of the text (e.g. SAO PAULO, BELO HORIZONTE, and 2-letter state codes)
  cleaned = cleaned.replace(/\s+(SAO\s+PAULO|SAO\s+PAU|RIO\s+DE\s+JANEIRO|BELO\s+HORIZONTE|BELO\s+HORIZO|CURITIBA|PORTO\s+ALEGRE|RECIFE|SALVADOR|FORTALEZA|BRASILIA|CAMPINAS|GUARULHOS|OSASCO|NITEROI|FLORIANOPOLIS)\s*$/gi, '');
  cleaned = cleaned.replace(/\s+(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)\s*$/gi, '');

  // Remove single characters or asterisks left over
  cleaned = cleaned.replace(/\s+\*\s*/g, ' ');

  // Clean trailing/leading spaces and double spaces
  cleaned = cleaned.trim().replace(/\s+/g, ' ');

  return cleaned || description;
}
