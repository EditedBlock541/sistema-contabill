import React, { useState, useEffect, useMemo } from "react";
import {
  BookOpen,
  Layers,
  Scale,
  FileSpreadsheet,
  TrendingUp,
  Package,
  Building2,
  TrendingDown,
  Plus,
  Trash2,
  Download,
  FileText,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  HelpCircle,
  Menu,
  X,
  Save,
  Edit3,
  Upload,
} from "lucide-react";

// ============================================================================
// DECLARAÇÕES DE TIPOS E INTERFACES (TYPESCRIPT)
// ============================================================================

type AccountType = "ATIVO" | "PASSIVO" | "PL" | "RECEITA" | "DESPESA";
type AccountNature = "DEVEDORA" | "CREDORA";

interface Account {
  code: string;
  name: string;
  type: AccountType;
  subGroup: string;
  nature: AccountNature;
}

interface JournalEntryLine {
  accountCode: string;
  debit: number;
  credit: number;
}

interface JournalEntry {
  id: string;
  date: string;
  description: string;
  origin: "MANUAL" | "ESTOQUE" | "ATIVO" | "DEPRECIACAO";
  lines: JournalEntryLine[];
}

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  unitCost: number;
}

interface FixedAsset {
  id: string;
  name: string;
  category: string;
  acquisitionDate: string;
  acquisitionValue: number;
  usefulLifeMonths: number;
  accumulatedDepreciation: number;
}

type TabId =
  | "diario"
  | "razao"
  | "balancete"
  | "balanco"
  | "dre"
  | "estoque"
  | "ativos"
  | "depreciacao";

// ============================================================================
// PLANO DE CONTAS DIDÁTICO PADRÃO (SIMPLIFICADO PARA ENSINO TÉCNICO)
// ============================================================================

const CHART_OF_ACCOUNTS: Account[] = [
  // ATIVO CIRCULANTE
  {
    code: "1.1.01",
    name: "Caixa",
    type: "ATIVO",
    subGroup: "Ativo Circulante",
    nature: "DEVEDORA",
  },
  {
    code: "1.1.02",
    name: "Banco",
    type: "ATIVO",
    subGroup: "Ativo Circulante",
    nature: "DEVEDORA",
  },
  {
    code: "1.1.03",
    name: "Clientes (Duplicatas a Receber)",
    type: "ATIVO",
    subGroup: "Ativo Circulante",
    nature: "DEVEDORA",
  },
  {
    code: "1.1.04",
    name: "Estoque de Mercadorias",
    type: "ATIVO",
    subGroup: "Ativo Circulante",
    nature: "DEVEDORA",
  },
  // ATIVO NÃO CIRCULANTE
  {
    code: "1.2.01",
    name: "Imóveis",
    type: "ATIVO",
    subGroup: "Ativo Não Circulante",
    nature: "DEVEDORA",
  },
  {
    code: "1.2.02",
    name: "Veículos",
    type: "ATIVO",
    subGroup: "Ativo Não Circulante",
    nature: "DEVEDORA",
  },
  {
    code: "1.2.03",
    name: "Móveis e Utensílios",
    type: "ATIVO",
    subGroup: "Ativo Não Circulante",
    nature: "DEVEDORA",
  },
  {
    code: "1.2.04",
    name: "Computadores e Periféricos",
    type: "ATIVO",
    subGroup: "Ativo Não Circulante",
    nature: "DEVEDORA",
  },
  {
    code: "1.2.05",
    name: "Máquinas e Equipamentos",
    type: "ATIVO",
    subGroup: "Ativo Não Circulante",
    nature: "DEVEDORA",
  },
  {
    code: "1.2.99",
    name: "(-) Depreciação Acumulada",
    type: "ATIVO",
    subGroup: "Ativo Não Circulante",
    nature: "CREDORA",
  },
  // PASSIVO CIRCULANTE
  {
    code: "2.1.01",
    name: "Fornecedores",
    type: "PASSIVO",
    subGroup: "Passivo Circulante",
    nature: "CREDORA",
  },
  {
    code: "2.1.02",
    name: "Salários a Pagar",
    type: "PASSIVO",
    subGroup: "Passivo Circulante",
    nature: "CREDORA",
  },
  {
    code: "2.1.03",
    name: "Impostos a Recolher",
    type: "PASSIVO",
    subGroup: "Passivo Circulante",
    nature: "CREDORA",
  },
  {
    code: "2.1.04",
    name: "Contas a Pagar",
    type: "PASSIVO",
    subGroup: "Passivo Circulante",
    nature: "CREDORA",
  },
  // PASSIVO NÃO CIRCULANTE
  {
    code: "2.2.01",
    name: "Empréstimos e Financiamentos LP",
    type: "PASSIVO",
    subGroup: "Passivo Não Circulante",
    nature: "CREDORA",
  },
  {
    code: "2.2.02",
    name: "Contas a Pagar LP",
    type: "PASSIVO",
    subGroup: "Passivo Não Circulante",
    nature: "CREDORA",
  },
  // PATRIMÔNIO LÍQUIDO
  {
    code: "3.1.01",
    name: "Capital Social",
    type: "PL",
    subGroup: "Patrimônio Líquido",
    nature: "CREDORA",
  },
  {
    code: "3.1.02",
    name: "Lucros ou Prejuízos Acumulados",
    type: "PL",
    subGroup: "Patrimônio Líquido",
    nature: "CREDORA",
  },
  // RECEITAS
  {
    code: "4.1.01",
    name: "Receita Bruta de Vendas",
    type: "RECEITA",
    subGroup: "Receitas Operacionais",
    nature: "CREDORA",
  },
  {
    code: "4.1.02",
    name: "Receita de Prestação de Serviços",
    type: "RECEITA",
    subGroup: "Receitas Operacionais",
    nature: "CREDORA",
  },
  // DESPESAS E CUSTOS
  {
    code: "5.1.01",
    name: "Custo das Mercadorias Vendidas (CMV)",
    type: "DESPESA",
    subGroup: "Custos Operacionais",
    nature: "DEVEDORA",
  },
  {
    code: "5.2.01",
    name: "Despesas com Salários e Encargos",
    type: "DESPESA",
    subGroup: "Despesas Operacionais",
    nature: "DEVEDORA",
  },
  {
    code: "5.2.02",
    name: "Despesas com Aluguel",
    type: "DESPESA",
    subGroup: "Despesas Operacionais",
    nature: "DEVEDORA",
  },
  {
    code: "5.2.03",
    name: "Despesas com Energia, Água e Internet",
    type: "DESPESA",
    subGroup: "Despesas Operacionais",
    nature: "DEVEDORA",
  },
  {
    code: "5.2.04",
    name: "Despesas com Depreciação",
    type: "DESPESA",
    subGroup: "Despesas Operacionais",
    nature: "DEVEDORA",
  },
  {
    code: "5.2.05",
    name: "Despesas Administrativas Gerais",
    type: "DESPESA",
    subGroup: "Despesas Operacionais",
    nature: "DEVEDORA",
  },
];

// ============================================================================
// UTILITÁRIOS DE FORMATAÇÃO E EXPORTAÇÃO (PDF & EXCEL)
// ============================================================================

const formatCurrency = (val: number): string => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(val || 0);
};

const formatDate = (dateStr: string): string => {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
};

const loadExternalLibraries = () => {
  if (typeof window === "undefined") return;

  if (!document.getElementById("xlsx-script")) {
    const xlsxScript = document.createElement("script");
    xlsxScript.id = "xlsx-script";
    xlsxScript.src =
      "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    xlsxScript.async = true;
    document.head.appendChild(xlsxScript);
  }

  if (!document.getElementById("jspdf-script")) {
    const jspdfScript = document.createElement("script");
    jspdfScript.id = "jspdf-script";
    jspdfScript.src =
      "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    jspdfScript.async = true;
    jspdfScript.onload = () => {
      const autotableScript = document.createElement("script");
      autotableScript.id = "jspdf-autotable-script";
      autotableScript.src =
        "https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js";
      autotableScript.async = true;
      document.head.appendChild(autotableScript);
    };
    document.head.appendChild(jspdfScript);
  }
};

// ============================================================================
// COMPONENTE PRINCIPAL DA APLICAÇÃO
// ============================================================================

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("diario");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [companyName, setCompanyName] = useState<string>(
    "Empresa Modelo Ltda - Turma ADM",
  );
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [assets, setAssets] = useState<FixedAsset[]>([]);

  useEffect(() => {
    loadExternalLibraries();
    try {
      const savedEntries = localStorage.getItem("contabiledu_entries");
      const savedInventory = localStorage.getItem("contabiledu_inventory");
      const savedAssets = localStorage.getItem("contabiledu_assets");
      const savedCompany = localStorage.getItem("contabiledu_company");

      if (savedCompany) setCompanyName(savedCompany);

      if (savedEntries) {
        setEntries(JSON.parse(savedEntries));
        if (savedInventory) setInventory(JSON.parse(savedInventory));
        if (savedAssets) setAssets(JSON.parse(savedAssets));
      } else {
        loadInitialDemoData();
      }
    } catch (e) {
      console.error("Erro ao carregar dados salvos:", e);
      loadInitialDemoData();
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("contabiledu_entries", JSON.stringify(entries));
      localStorage.setItem("contabiledu_inventory", JSON.stringify(inventory));
      localStorage.setItem("contabiledu_assets", JSON.stringify(assets));
      localStorage.setItem("contabiledu_company", companyName);
    } catch (e) {
      console.error("Erro ao salvar no localStorage:", e);
    }
  }, [entries, inventory, assets, companyName]);

  const notify = (text: string, type: "success" | "error" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadInitialDemoData = () => {
    const demoEntries: JournalEntry[] = [
      {
        id: "init-1",
        date: "2025-04-01",
        description: "Abertura da empresa",
        origin: "MANUAL",
        lines: [
          { accountCode: "1.1.02", debit: 150000, credit: 0 },
          { accountCode: "3.1.01", debit: 0, credit: 150000 },
        ],
      },
      {
        id: "init-2",
        date: "2025-04-03",
        description: "Compra de terreno à prazo",
        origin: "MANUAL",
        lines: [
          { accountCode: "1.2.01", debit: 100000, credit: 0 },
          { accountCode: "2.1.04", debit: 0, credit: 100000 },
        ],
      },
      {
        id: "init-3",
        date: "2025-04-04",
        description: "Compra de carro à vista",
        origin: "MANUAL",
        lines: [
          { accountCode: "1.2.02", debit: 25000, credit: 0 },
          { accountCode: "1.1.02", debit: 0, credit: 25000 },
        ],
      },
      {
        id: "init-4",
        date: "2025-04-05",
        description: "Pagamento de parcela do terreno",
        origin: "MANUAL",
        lines: [
          { accountCode: "2.1.04", debit: 35000, credit: 0 },
          { accountCode: "1.1.02", debit: 0, credit: 35000 },
        ],
      },
      {
        id: "init-5",
        date: "2025-04-06",
        description: "Saque",
        origin: "MANUAL",
        lines: [
          { accountCode: "1.1.01", debit: 5000, credit: 0 },
          { accountCode: "1.1.02", debit: 0, credit: 5000 },
        ],
      },
    ];
    setEntries(demoEntries);
    setInventory([]);
    setAssets([]);
  };

  const handleResetData = () => {
    setEntries([]);
    setInventory([]);
    setAssets([]);
    localStorage.removeItem("contabiledu_entries");
    localStorage.removeItem("contabiledu_inventory");
    localStorage.removeItem("contabiledu_assets");
    notify(
      "Todos os lançamentos e controles foram zerados para um novo exercício!",
      "success",
    );
  };

  // ============================================================================
  // EXPORTAR E IMPORTAR TRABALHO CONTÁBIL COMPLETO (ARQUIVO EXCEL .XLSX / .XLSS)
  // ============================================================================

  const handleExportFullWorkbook = () => {
    const XLSX = (window as any).XLSX;
    if (!XLSX) {
      notify(
        "Aguarde um instante, carregando biblioteca de planilhas...",
        "error",
      );
      return;
    }

    try {
      const wb = XLSX.utils.book_new();

      const diarioRows: any[][] = [
        ["Data", "Histórico", "Débito", "Crédito", "Valor (R$)"],
      ];
      accountingEngine.sortedEntries.forEach((e) => {
        const debits = e.lines.filter((l) => l.debit > 0);
        const credits = e.lines.filter((l) => l.credit > 0);
        if (
          debits.length === 1 &&
          credits.length === 1 &&
          Math.abs(debits[0].debit - credits[0].credit) < 0.005
        ) {
          const dAcc = CHART_OF_ACCOUNTS.find(
            (a) => a.code === debits[0].accountCode,
          );
          const cAcc = CHART_OF_ACCOUNTS.find(
            (a) => a.code === credits[0].accountCode,
          );
          diarioRows.push([
            formatDate(e.date),
            e.description,
            dAcc?.name || "",
            cAcc?.name || "",
            debits[0].debit,
          ]);
        } else {
          e.lines.forEach((l) => {
            const acc = CHART_OF_ACCOUNTS.find((a) => a.code === l.accountCode);
            diarioRows.push([
              formatDate(e.date),
              e.description,
              l.debit > 0 ? acc?.name || "" : "",
              l.credit > 0 ? acc?.name || "" : "",
              l.debit > 0 ? l.debit : l.credit,
            ]);
          });
        }
      });
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.aoa_to_sheet(diarioRows),
        "Livro Diário",
      );

      const razaoRows: any[][] = [];
      Object.values(accountingEngine.ledgerMap).forEach((item) => {
        if (item.movements.length > 0) {
          razaoRows.push(["Conta", item.account.name, "", ""]);
          razaoRows.push(["Data", "Histórico", "Débito", "Crédito"]);
          item.movements.forEach((m) =>
            razaoRows.push([
              formatDate(m.date),
              m.description,
              m.debit || "",
              m.credit || "",
            ]),
          );
          razaoRows.push([
            "",
            "Saldo",
            item.totalDebit || "",
            item.totalCredit || "",
          ]);
          razaoRows.push([
            "",
            "Saldo Final",
            item.balanceType === "D" ? item.finalBalance : "",
            item.balanceType === "C" ? item.finalBalance : "",
          ]);
          razaoRows.push(["", "", "", ""]);
        }
      });
      if (razaoRows.length > 0) {
        XLSX.utils.book_append_sheet(
          wb,
          XLSX.utils.aoa_to_sheet(razaoRows),
          "Livro Razão",
        );
      }

      const balanceteRows: any[][] = [["Conta", "Débito", "Crédito"]];
      accountingEngine.trialBalance.forEach((i) => {
        balanceteRows.push([
          i.account.name,
          i.balanceType === "D" ? i.finalBalance : "",
          i.balanceType === "C" ? i.finalBalance : "",
        ]);
      });
      balanceteRows.push([
        "Saldo",
        accountingEngine.trialTotals.debitBalance,
        accountingEngine.trialTotals.creditBalance,
      ]);
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.aoa_to_sheet(balanceteRows),
        "Balancete",
      );

      const b = accountingEngine.balanco;
      const balancoRows: any[][] = [
        ["ATIVO", "Valor (R$)", "PASSIVO E PATRIMÔNIO LÍQUIDO", "Valor (R$)"],
        [
          "ATIVO CIRCULANTE",
          b.totalAtivoCirculante,
          "PASSIVO CIRCULANTE",
          b.totalPassivoCirculante,
        ],
      ];
      b.ativoCirculante.forEach((i) =>
        balancoRows.push([
          `  ${i.account.name}`,
          i.totalDebit - i.totalCredit,
          "",
          "",
        ]),
      );
      b.passivoCirculante.forEach((i) =>
        balancoRows.push([
          "",
          "",
          `  ${i.account.name}`,
          i.totalCredit - i.totalDebit,
        ]),
      );
      balancoRows.push([
        "ATIVO NÃO CIRCULANTE",
        b.totalAtivoNaoCirculante,
        "PASSIVO NÃO CIRCULANTE",
        b.totalPassivoNaoCirculante,
      ]);
      b.ativoNaoCirculante.forEach((i) =>
        balancoRows.push([
          `  ${i.account.name}`,
          i.totalDebit - i.totalCredit,
          "",
          "",
        ]),
      );
      b.passivoNaoCirculante.forEach((i) =>
        balancoRows.push([
          "",
          "",
          `  ${i.account.name}`,
          i.totalCredit - i.totalDebit,
        ]),
      );
      balancoRows.push(["", "", "PATRIMÔNIO LÍQUIDO", b.totalPL]);
      b.equityAccounts.forEach((i) =>
        balancoRows.push([
          "",
          "",
          `  ${i.account.name}`,
          i.totalCredit - i.totalDebit,
        ]),
      );
      balancoRows.push(["", "", "  Resultado do Exercício (DRE)", b.netIncome]);
      balancoRows.push([
        "TOTAL DO ATIVO",
        b.totalAtivo,
        "TOTAL PASSIVO + PL",
        b.totalPassivoEPL,
      ]);
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.aoa_to_sheet(balancoRows),
        "Balanço Patrimonial",
      );

      const d = accountingEngine.dre;
      const dreRows: any[][] = [
        ["Descrição", "Valor (R$)"],
        ["(+) RECEITA OPERACIONAL BRUTA", d.totalRevenue],
        ...d.revenueAccounts.map((i) => [
          `  ${i.account.name}`,
          i.totalCredit - i.totalDebit,
        ]),
        ["(-) CUSTO DAS MERCADORIAS VENDIDAS (CMV)", -d.totalCosts],
        ["(=) LUCRO BRUTO", d.grossProfit],
        ["(-) DESPESAS OPERACIONAIS", -d.totalExpenses],
        ...d.expenseAccounts.map((i) => [
          `  ${i.account.name}`,
          -(i.totalDebit - i.totalCredit),
        ]),
        ["(=) RESULTADO LÍQUIDO DO EXERCÍCIO", d.netIncome],
      ];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(dreRows), "DRE");

      const estoqueRows: any[][] = [
        [
          "SKU",
          "Produto",
          "Quantidade",
          "Custo Unitário (R$)",
          "Valor Total (R$)",
        ],
      ];
      inventory.forEach((i) =>
        estoqueRows.push([
          i.sku,
          i.name,
          i.quantity,
          i.unitCost,
          i.quantity * i.unitCost,
        ]),
      );
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.aoa_to_sheet(estoqueRows),
        "Estoque",
      );

      const ativosRows: any[][] = [
        [
          "Bem / Ativo",
          "Categoria",
          "Aquisição",
          "Valor Original (R$)",
          "Vida Útil (Meses)",
          "Deprec. Acumulada (R$)",
          "Valor Líquido (R$)",
        ],
      ];
      assets.forEach((a) =>
        ativosRows.push([
          a.name,
          a.category,
          formatDate(a.acquisitionDate),
          a.acquisitionValue,
          a.usefulLifeMonths,
          a.accumulatedDepreciation,
          a.acquisitionValue - a.accumulatedDepreciation,
        ]),
      );
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.aoa_to_sheet(ativosRows),
        "Ativos e Depreciação",
      );

      const backupPayload = JSON.stringify({
        version: "1.0",
        companyName,
        entries,
        inventory,
        assets,
      });
      const chunkSize = 30000;
      const backupRows: any[][] = [["CONTABILEDU_BACKUP_V1"]];
      for (let i = 0; i < backupPayload.length; i += chunkSize) {
        backupRows.push([backupPayload.slice(i, i + chunkSize)]);
      }
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.aoa_to_sheet(backupRows),
        "_DadosSistema",
      );

      const safeName =
        companyName
          .replace(/[^a-zA-Z0-9À-ÿ\s-]/g, "")
          .trim()
          .replace(/\s+/g, "_") || "Trabalho_Contabil";
      const fileName = `${safeName}_${new Date().toISOString().split("T")[0]}.xlsx`;
      XLSX.writeFile(wb, fileName);
      notify(
        `Trabalho completo salvo em "${fileName}"! Você pode reimportá-lo quando quiser.`,
      );
    } catch (err) {
      console.error(err);
      notify("Erro ao exportar o arquivo de trabalho.", "error");
    }
  };

  const handleImportFullWorkbook = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const XLSX = (window as any).XLSX;
    if (!XLSX) {
      notify(
        "Aguarde um instante, carregando biblioteca de planilhas...",
        "error",
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: "array" });

        if (wb.SheetNames.includes("_DadosSistema")) {
          const ws = wb.Sheets["_DadosSistema"];
          const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });
          if (rows.length > 1 && rows[0][0] === "CONTABILEDU_BACKUP_V1") {
            const jsonStr = rows
              .slice(1)
              .map((r) => r[0] || "")
              .join("");
            const parsed = JSON.parse(jsonStr);
            if (parsed.companyName) setCompanyName(parsed.companyName);
            if (Array.isArray(parsed.entries)) setEntries(parsed.entries);
            if (Array.isArray(parsed.inventory)) setInventory(parsed.inventory);
            if (Array.isArray(parsed.assets)) setAssets(parsed.assets);
            notify(
              "Trabalho contábil importado com sucesso! Você pode continuar de onde parou.",
            );
            return;
          }
        }

        const diarioSheetName =
          wb.SheetNames.find(
            (n: string) =>
              n.toLowerCase().includes("diário") ||
              n.toLowerCase().includes("diario"),
          ) || wb.SheetNames[0];
        const wsDiario = wb.Sheets[diarioSheetName];
        const rows: any[][] = XLSX.utils.sheet_to_json(wsDiario, { header: 1 });

        if (rows.length > 1) {
          const importedEntries: JournalEntry[] = [];
          for (let i = 1; i < rows.length; i++) {
            const [rawDate, desc, debitName, creditName, rawVal] = rows[i];
            if (!desc && !debitName && !creditName) continue;

            let isoDate = new Date().toISOString().split("T")[0];
            if (typeof rawDate === "string" && rawDate.includes("/")) {
              const parts = rawDate.split("/");
              if (parts.length === 3) {
                const yr = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
                isoDate = `${yr}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
              }
            } else if (typeof rawDate === "string" && rawDate.includes("-")) {
              isoDate = rawDate;
            }

            const val =
              typeof rawVal === "number"
                ? rawVal
                : parseFloat(
                    String(rawVal || "0")
                      .replace(/[^\d,.-]/g, "")
                      .replace(",", "."),
                  ) || 0;
            const dAcc = CHART_OF_ACCOUNTS.find(
              (a) =>
                a.name.toLowerCase() ===
                String(debitName || "")
                  .trim()
                  .toLowerCase(),
            );
            const cAcc = CHART_OF_ACCOUNTS.find(
              (a) =>
                a.name.toLowerCase() ===
                String(creditName || "")
                  .trim()
                  .toLowerCase(),
            );

            const lines: JournalEntryLine[] = [];
            if (dAcc && val > 0)
              lines.push({ accountCode: dAcc.code, debit: val, credit: 0 });
            if (cAcc && val > 0)
              lines.push({ accountCode: cAcc.code, debit: 0, credit: val });

            if (lines.length > 0 || desc) {
              importedEntries.push({
                id: `imp-${Date.now()}-${i}`,
                date: isoDate,
                description: String(desc || "Lançamento Importado"),
                origin: "MANUAL",
                lines,
              });
            }
          }

          if (importedEntries.length > 0) {
            setEntries(importedEntries);
            notify(
              `${importedEntries.length} lançamento(s) importado(s) da planilha!`,
            );
            return;
          }
        }

        notify(
          "Não foram encontrados dados contábeis válidos neste arquivo.",
          "error",
        );
      } catch (err) {
        console.error(err);
        notify(
          "Erro ao ler o arquivo. Certifique-se de selecionar um arquivo Excel válido (.xlsx / .xlss).",
          "error",
        );
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // ============================================================================
  // MOTOR CONTÁBIL (CÁLCULOS AUTOMÁTICOS DE RAZÃO, BALANCETE, DRE E BALANÇO)
  // ============================================================================

  const accountingEngine = useMemo(() => {
    const ledgerMap: Record<
      string,
      {
        account: Account;
        movements: {
          entryId: string;
          date: string;
          description: string;
          debit: number;
          credit: number;
          balance: number;
        }[];
        totalDebit: number;
        totalCredit: number;
        finalBalance: number;
        balanceType: "D" | "C" | "ZERO";
      }
    > = {};

    CHART_OF_ACCOUNTS.forEach((acc) => {
      ledgerMap[acc.code] = {
        account: acc,
        movements: [],
        totalDebit: 0,
        totalCredit: 0,
        finalBalance: 0,
        balanceType: "ZERO",
      };
    });

    const sortedEntries = [...entries].sort((a, b) =>
      a.date.localeCompare(b.date),
    );

    sortedEntries.forEach((entry) => {
      entry.lines.forEach((line) => {
        const target = ledgerMap[line.accountCode];
        if (!target) return;

        target.totalDebit += line.debit;
        target.totalCredit += line.credit;

        let currentBal = 0;
        if (target.account.nature === "DEVEDORA") {
          currentBal = target.totalDebit - target.totalCredit;
        } else {
          currentBal = target.totalCredit - target.totalDebit;
        }

        target.movements.push({
          entryId: entry.id,
          date: entry.date,
          description: entry.description,
          debit: line.debit,
          credit: line.credit,
          balance: currentBal,
        });
      });
    });

    Object.values(ledgerMap).forEach((item) => {
      const diff = item.totalDebit - item.totalCredit;
      if (Math.abs(diff) < 0.005) {
        item.finalBalance = 0;
        item.balanceType = "ZERO";
      } else if (diff > 0) {
        item.finalBalance = diff;
        item.balanceType = "D";
      } else {
        item.finalBalance = Math.abs(diff);
        item.balanceType = "C";
      }
    });

    const trialBalance = Object.values(ledgerMap).filter(
      (item) => item.totalDebit > 0 || item.totalCredit > 0,
    );

    const trialTotals = trialBalance.reduce(
      (acc, curr) => {
        acc.debitMovement += curr.totalDebit;
        acc.creditMovement += curr.totalCredit;
        if (curr.balanceType === "D") acc.debitBalance += curr.finalBalance;
        if (curr.balanceType === "C") acc.creditBalance += curr.finalBalance;
        return acc;
      },
      {
        debitMovement: 0,
        creditMovement: 0,
        debitBalance: 0,
        creditBalance: 0,
      },
    );

    const revenueAccounts = Object.values(ledgerMap).filter(
      (i) =>
        i.account.type === "RECEITA" && (i.totalDebit > 0 || i.totalCredit > 0),
    );
    const costAccounts = Object.values(ledgerMap).filter(
      (i) =>
        i.account.code === "5.1.01" && (i.totalDebit > 0 || i.totalCredit > 0),
    );
    const expenseAccounts = Object.values(ledgerMap).filter(
      (i) =>
        i.account.type === "DESPESA" &&
        i.account.code !== "5.1.01" &&
        (i.totalDebit > 0 || i.totalCredit > 0),
    );

    const totalRevenue = revenueAccounts.reduce(
      (sum, i) => sum + (i.totalCredit - i.totalDebit),
      0,
    );
    const totalCosts = costAccounts.reduce(
      (sum, i) => sum + (i.totalDebit - i.totalCredit),
      0,
    );
    const grossProfit = totalRevenue - totalCosts;
    const totalExpenses = expenseAccounts.reduce(
      (sum, i) => sum + (i.totalDebit - i.totalCredit),
      0,
    );
    const netIncome = grossProfit - totalExpenses;

    const activeAccounts = Object.values(ledgerMap).filter(
      (i) =>
        i.account.type === "ATIVO" && (i.totalDebit > 0 || i.totalCredit > 0),
    );
    const passiveAccounts = Object.values(ledgerMap).filter(
      (i) =>
        i.account.type === "PASSIVO" && (i.totalDebit > 0 || i.totalCredit > 0),
    );
    const equityAccounts = Object.values(ledgerMap).filter(
      (i) => i.account.type === "PL" && (i.totalDebit > 0 || i.totalCredit > 0),
    );

    const ativoCirculante = activeAccounts.filter(
      (i) => i.account.subGroup === "Ativo Circulante",
    );
    const ativoNaoCirculante = activeAccounts.filter(
      (i) => i.account.subGroup === "Ativo Não Circulante",
    );

    const getSignedAssetValue = (item: (typeof activeAccounts)[0]) => {
      return item.totalDebit - item.totalCredit;
    };

    const totalAtivoCirculante = ativoCirculante.reduce(
      (s, i) => s + getSignedAssetValue(i),
      0,
    );
    const totalAtivoNaoCirculante = ativoNaoCirculante.reduce(
      (s, i) => s + getSignedAssetValue(i),
      0,
    );
    const totalAtivo = totalAtivoCirculante + totalAtivoNaoCirculante;

    const passivoCirculante = passiveAccounts.filter(
      (i) => i.account.subGroup === "Passivo Circulante",
    );
    const passivoNaoCirculante = passiveAccounts.filter(
      (i) => i.account.subGroup === "Passivo Não Circulante",
    );

    const totalPassivoCirculante = passivoCirculante.reduce(
      (s, i) => s + (i.totalCredit - i.totalDebit),
      0,
    );
    const totalPassivoNaoCirculante = passivoNaoCirculante.reduce(
      (s, i) => s + (i.totalCredit - i.totalDebit),
      0,
    );

    const totalPLBase = equityAccounts.reduce(
      (s, i) => s + (i.totalCredit - i.totalDebit),
      0,
    );
    const totalPL = totalPLBase + netIncome;
    const totalPassivoEPL =
      totalPassivoCirculante + totalPassivoNaoCirculante + totalPL;

    return {
      ledgerMap,
      sortedEntries,
      trialBalance,
      trialTotals,
      dre: {
        revenueAccounts,
        costAccounts,
        expenseAccounts,
        totalRevenue,
        totalCosts,
        grossProfit,
        totalExpenses,
        netIncome,
      },
      balanco: {
        ativoCirculante,
        ativoNaoCirculante,
        totalAtivoCirculante,
        totalAtivoNaoCirculante,
        totalAtivo,
        passivoCirculante,
        passivoNaoCirculante,
        totalPassivoCirculante,
        totalPassivoNaoCirculante,
        equityAccounts,
        totalPLBase,
        netIncome,
        totalPL,
        totalPassivoEPL,
      },
    };
  }, [entries]);

  // ============================================================================
  // FUNÇÕES DE EXPORTAÇÃO (PDF E EXCEL)
  // ============================================================================

  const exportToExcel = (
    reportName: string,
    sheetsData: { sheetName: string; rows: any[][] }[],
  ) => {
    const XLSX = (window as any).XLSX;
    if (!XLSX) {
      notify(
        "Aguarde um instante, carregando biblioteca de planilhas...",
        "error",
      );
      return;
    }

    try {
      const wb = XLSX.utils.book_new();
      sheetsData.forEach((sheet) => {
        const ws = XLSX.utils.aoa_to_sheet(sheet.rows);
        XLSX.utils.book_append_sheet(wb, ws, sheet.sheetName.substring(0, 31));
      });
      const fileName = `${reportName.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.xlsx`;
      XLSX.writeFile(wb, fileName);
      notify(`Planilha Excel "${fileName}" gerada com sucesso!`);
    } catch (err) {
      console.error(err);
      notify("Erro ao gerar arquivo Excel.", "error");
    }
  };

  const exportToPDF = (
    title: string,
    headers: string[],
    bodyRows: any[][],
    summaryText?: string,
  ) => {
    const jspdf = (window as any).jspdf;
    if (!jspdf || !jspdf.jsPDF) {
      notify("Aguarde um instante, carregando gerador de PDF...", "error");
      return;
    }

    try {
      const doc = new jspdf.jsPDF();
      doc.setFontSize(14);
      doc.setTextColor(30, 41, 59);
      doc.text(companyName, 14, 16);

      doc.setFontSize(11);
      doc.setTextColor(71, 85, 105);
      doc.text(title, 14, 23);

      doc.setFontSize(9);
      doc.text(
        `Emitido em: ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR")}`,
        14,
        29,
      );

      (doc as any).autoTable({
        startY: 34,
        head: [headers],
        body: bodyRows,
        theme: "grid",
        headStyles: {
          fillColor: [37, 99, 235],
          textColor: 255,
          fontStyle: "bold",
        },
        styles: { fontSize: 8.5, cellPadding: 2.5 },
        alternateRowStyles: { fillColor: [248, 250, 252] },
      });

      if (summaryText) {
        const finalY = (doc as any).lastAutoTable.finalY || 40;
        doc.setFontSize(10);
        doc.setFont(undefined, "bold");
        doc.text(summaryText, 14, finalY + 10);
      }

      const fileName = `${title.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.pdf`;
      doc.save(fileName);
      notify(`Documento PDF "${fileName}" gerado com sucesso!`);
    } catch (err) {
      console.error(err);
      notify("Erro ao gerar documento PDF.", "error");
    }
  };

  // ============================================================================
  // MENU DE NAVEGAÇÃO
  // ============================================================================

  const navItems: {
    id: TabId;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: "diario",
      label: "Livro Diário",
      icon: <BookOpen className="w-4 h-4" />,
    },
    { id: "razao", label: "Livro Razão", icon: <Layers className="w-4 h-4" /> },
    {
      id: "balancete",
      label: "Balancete",
      icon: <Scale className="w-4 h-4" />,
    },
    {
      id: "balanco",
      label: "Balanço Patrimonial",
      icon: <FileSpreadsheet className="w-4 h-4" />,
    },
    { id: "dre", label: "DRE", icon: <TrendingUp className="w-4 h-4" /> },
    {
      id: "estoque",
      label: "Controle de Estoque",
      icon: <Package className="w-4 h-4" />,
      badge: "Auto",
    },
    {
      id: "ativos",
      label: "Controle de Ativos",
      icon: <Building2 className="w-4 h-4" />,
      badge: "Auto",
    },
    {
      id: "depreciacao",
      label: "Depreciação",
      icon: <TrendingDown className="w-4 h-4" />,
      badge: "Auto",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* NOTIFICAÇÃO TOAST */}
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border transition-all ${
            toastMessage.type === "success"
              ? "bg-emerald-600 text-white border-emerald-500"
              : "bg-rose-600 text-white border-rose-500"
          }`}
        >
          {toastMessage.type === "success" ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span className="text-sm font-medium">{toastMessage.text}</span>
        </div>
      )}

      {/* CABEÇALHO SUPERIOR */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800"
              aria-label="Abrir Menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
            <div className="bg-blue-600 p-2 rounded-xl">
              <Scale className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight leading-none">
                ContábilEdu
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Sistema Contábil Didático • Técnico em Administração
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700">
            <span className="text-xs text-slate-400">Empresa/Aluno:</span>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="bg-transparent text-sm font-medium text-white focus:outline-none border-b border-transparent focus:border-blue-400 w-56"
              placeholder="Nome da Empresa ou Aluno"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xlss,.xls"
              onChange={handleImportFullWorkbook}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Importar um arquivo de trabalho salvo anteriormente (.xlsx / .xlss)"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-semibold transition"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Importar Trabalho</span>
            </button>
            <button
              onClick={handleExportFullWorkbook}
              title="Baixar arquivo completo com todas as abas para salvar ou continuar depois"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salvar Trabalho (.xlsx)</span>
            </button>
            <button
              onClick={() => setShowHelpModal(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
              title="Guia Rápido"
            >
              <HelpCircle className="w-4 h-4 text-blue-400" />
            </button>
            <button
              onClick={handleResetData}
              title="Zerar todos os dados para iniciar novo exercício"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-200 border border-rose-800/50 text-xs font-medium transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* NAVEGAÇÃO DESKTOP */}
        <nav className="hidden lg:block bg-slate-800/90 border-t border-slate-700/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1 overflow-x-auto py-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition whitespace-nowrap ${
                  activeTab === item.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-700/70 hover:text-white"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${
                      activeTab === item.id
                        ? "bg-blue-500 text-white"
                        : "bg-slate-700 text-emerald-400"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </nav>

        {/* NAVEGAÇÃO MOBILE */}
        {mobileMenuOpen && (
          <nav className="lg:hidden bg-slate-800 border-t border-slate-700 px-4 py-3 space-y-1">
            <div className="pb-3 mb-2 border-b border-slate-700">
              <label className="text-xs text-slate-400 block mb-1">
                Nome da Empresa / Aluno:
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-slate-900 text-sm text-white px-3 py-2 rounded-lg border border-slate-700"
              />
            </div>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium ${
                  activeTab === item.id
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-700"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900/50 text-emerald-400">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "diario" && (
          <LivroDiarioView
            entries={accountingEngine.sortedEntries}
            onAddEntry={(newEntry, isBalanced) => {
              setEntries((prev) => [...prev, newEntry]);
              if (isBalanced) {
                notify("Lançamento registrado no Livro Diário!");
              } else {
                notify(
                  "Lançamento salvo com pendência! Corrija a diferença de Débito/Crédito depois.",
                  "error",
                );
              }
            }}
            onUpdateEntry={(updatedEntry, isBalanced) => {
              setEntries((prev) =>
                prev.map((e) => (e.id === updatedEntry.id ? updatedEntry : e)),
              );
              if (isBalanced) {
                notify("Lançamento corrigido e equilibrado com sucesso!");
              } else {
                notify(
                  "Lançamento atualizado, mas ainda possui diferença entre Débito e Crédito.",
                  "error",
                );
              }
            }}
            onDeleteEntry={(id) => {
              setEntries((prev) => prev.filter((e) => e.id !== id));
              notify("Lançamento removido.");
            }}
            onExportExcel={() => {
              const rows: any[][] = [
                ["Data", "Histórico", "Débito", "Crédito", "Valor (R$)"],
              ];
              accountingEngine.sortedEntries.forEach((e) => {
                const debits = e.lines.filter((l) => l.debit > 0);
                const credits = e.lines.filter((l) => l.credit > 0);
                if (
                  debits.length === 1 &&
                  credits.length === 1 &&
                  Math.abs(debits[0].debit - credits[0].credit) < 0.005
                ) {
                  const dAcc = CHART_OF_ACCOUNTS.find(
                    (a) => a.code === debits[0].accountCode,
                  );
                  const cAcc = CHART_OF_ACCOUNTS.find(
                    (a) => a.code === credits[0].accountCode,
                  );
                  rows.push([
                    formatDate(e.date),
                    e.description,
                    dAcc?.name || "",
                    cAcc?.name || "",
                    debits[0].debit,
                  ]);
                } else {
                  e.lines.forEach((l) => {
                    const acc = CHART_OF_ACCOUNTS.find(
                      (a) => a.code === l.accountCode,
                    );
                    rows.push([
                      formatDate(e.date),
                      e.description,
                      l.debit > 0 ? acc?.name || "" : "",
                      l.credit > 0 ? acc?.name || "" : "",
                      l.debit > 0 ? l.debit : l.credit,
                    ]);
                  });
                }
              });
              exportToExcel("Livro_Diario", [
                { sheetName: "Livro Diário", rows },
              ]);
            }}
            onExportPDF={() => {
              const body: any[][] = [];
              accountingEngine.sortedEntries.forEach((e) => {
                const debits = e.lines.filter((l) => l.debit > 0);
                const credits = e.lines.filter((l) => l.credit > 0);
                if (
                  debits.length === 1 &&
                  credits.length === 1 &&
                  Math.abs(debits[0].debit - credits[0].credit) < 0.005
                ) {
                  const dAcc = CHART_OF_ACCOUNTS.find(
                    (a) => a.code === debits[0].accountCode,
                  );
                  const cAcc = CHART_OF_ACCOUNTS.find(
                    (a) => a.code === credits[0].accountCode,
                  );
                  body.push([
                    formatDate(e.date),
                    e.description,
                    dAcc?.name || "",
                    cAcc?.name || "",
                    formatCurrency(debits[0].debit),
                  ]);
                } else {
                  e.lines.forEach((l, idx) => {
                    const acc = CHART_OF_ACCOUNTS.find(
                      (a) => a.code === l.accountCode,
                    );
                    body.push([
                      idx === 0 ? formatDate(e.date) : "",
                      idx === 0 ? e.description : "",
                      l.debit > 0 ? acc?.name || "" : "-",
                      l.credit > 0 ? acc?.name || "" : "-",
                      formatCurrency(l.debit > 0 ? l.debit : l.credit),
                    ]);
                  });
                }
              });
              exportToPDF(
                "Livro Diário",
                ["Data", "Histórico", "Débito", "Crédito", "Valor"],
                body,
              );
            }}
          />
        )}

        {activeTab === "razao" && (
          <LivroRazaoView
            ledgerMap={accountingEngine.ledgerMap}
            onExportExcel={() => {
              const rows: any[][] = [];
              Object.values(accountingEngine.ledgerMap).forEach((item) => {
                if (item.movements.length > 0) {
                  rows.push(["Conta", item.account.name, "", ""]);
                  rows.push(["Data", "Histórico", "Débito", "Crédito"]);
                  item.movements.forEach((m) => {
                    rows.push([
                      formatDate(m.date),
                      m.description,
                      m.debit || "",
                      m.credit || "",
                    ]);
                  });
                  rows.push([
                    "",
                    "Saldo",
                    item.totalDebit || "",
                    item.totalCredit || "",
                  ]);
                  rows.push([
                    "",
                    "Saldo Final",
                    item.balanceType === "D" ? item.finalBalance : "",
                    item.balanceType === "C" ? item.finalBalance : "",
                  ]);
                  rows.push(["", "", "", ""]);
                }
              });
              if (rows.length === 0)
                return notify("Não há movimentações para exportar.", "error");
              exportToExcel("Livro_Razao", [
                { sheetName: "Livro Razão", rows },
              ]);
            }}
            onExportPDF={() => {
              const body: any[][] = [];
              Object.values(accountingEngine.ledgerMap).forEach((item) => {
                if (item.movements.length > 0) {
                  body.push([
                    {
                      content: `Conta: ${item.account.name}`,
                      colSpan: 4,
                      styles: { fillColor: [226, 232, 240], fontStyle: "bold" },
                    },
                  ]);
                  item.movements.forEach((m) => {
                    body.push([
                      formatDate(m.date),
                      m.description,
                      m.debit > 0 ? formatCurrency(m.debit) : "",
                      m.credit > 0 ? formatCurrency(m.credit) : "",
                    ]);
                  });
                  body.push([
                    "",
                    {
                      content: "Soma das Colunas",
                      styles: { fontStyle: "bold" },
                    },
                    {
                      content:
                        item.totalDebit > 0
                          ? formatCurrency(item.totalDebit)
                          : "",
                      styles: { fontStyle: "bold" },
                    },
                    {
                      content:
                        item.totalCredit > 0
                          ? formatCurrency(item.totalCredit)
                          : "",
                      styles: { fontStyle: "bold" },
                    },
                  ]);
                  body.push([
                    "",
                    {
                      content: "Saldo Final",
                      styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
                    },
                    {
                      content:
                        item.balanceType === "D"
                          ? formatCurrency(item.finalBalance)
                          : "",
                      styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
                    },
                    {
                      content:
                        item.balanceType === "C"
                          ? formatCurrency(item.finalBalance)
                          : "",
                      styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
                    },
                  ]);
                }
              });
              if (body.length === 0)
                return notify("Não há movimentações para exportar.", "error");
              exportToPDF(
                "Livro Razão",
                ["Data", "Histórico", "Débito", "Crédito"],
                body,
              );
            }}
          />
        )}

        {activeTab === "balancete" && (
          <BalanceteView
            trialBalance={accountingEngine.trialBalance}
            totals={accountingEngine.trialTotals}
            onExportExcel={() => {
              const rows: any[][] = [["Conta", "Débito", "Crédito"]];
              accountingEngine.trialBalance.forEach((i) => {
                rows.push([
                  i.account.name,
                  i.balanceType === "D" ? i.finalBalance : "",
                  i.balanceType === "C" ? i.finalBalance : "",
                ]);
              });
              rows.push([
                "Saldo",
                accountingEngine.trialTotals.debitBalance,
                accountingEngine.trialTotals.creditBalance,
              ]);
              exportToExcel("Balancete_Verificacao", [
                { sheetName: "Balancete", rows },
              ]);
            }}
            onExportPDF={() => {
              const body: any[][] = accountingEngine.trialBalance.map(
                (i): any[] => [
                  i.account.name,
                  i.balanceType === "D" ? formatCurrency(i.finalBalance) : "",
                  i.balanceType === "C" ? formatCurrency(i.finalBalance) : "",
                ],
              );
              body.push([
                {
                  content: "Saldo",
                  styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
                },
                {
                  content: formatCurrency(
                    accountingEngine.trialTotals.debitBalance,
                  ),
                  styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
                },
                {
                  content: formatCurrency(
                    accountingEngine.trialTotals.creditBalance,
                  ),
                  styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
                },
              ]);
              exportToPDF(
                "Balancete de Verificação",
                ["Conta", "Débito", "Crédito"],
                body,
              );
            }}
          />
        )}

        {activeTab === "balanco" && (
          <BalancoPatrimonialView
            balanco={accountingEngine.balanco}
            onExportExcel={() => {
              const b = accountingEngine.balanco;
              const rows: any[][] = [
                [
                  "ATIVO",
                  "Valor (R$)",
                  "PASSIVO E PATRIMÔNIO LÍQUIDO",
                  "Valor (R$)",
                ],
                [
                  "ATIVO CIRCULANTE",
                  b.totalAtivoCirculante,
                  "PASSIVO CIRCULANTE",
                  b.totalPassivoCirculante,
                ],
              ];
              b.ativoCirculante.forEach((i) =>
                rows.push([
                  `  ${i.account.name}`,
                  i.totalDebit - i.totalCredit,
                  "",
                  "",
                ]),
              );
              b.passivoCirculante.forEach((i) =>
                rows.push([
                  "",
                  "",
                  `  ${i.account.name}`,
                  i.totalCredit - i.totalDebit,
                ]),
              );
              rows.push([
                "ATIVO NÃO CIRCULANTE",
                b.totalAtivoNaoCirculante,
                "PASSIVO NÃO CIRCULANTE",
                b.totalPassivoNaoCirculante,
              ]);
              b.ativoNaoCirculante.forEach((i) =>
                rows.push([
                  `  ${i.account.name}`,
                  i.totalDebit - i.totalCredit,
                  "",
                  "",
                ]),
              );
              b.passivoNaoCirculante.forEach((i) =>
                rows.push([
                  "",
                  "",
                  `  ${i.account.name}`,
                  i.totalCredit - i.totalDebit,
                ]),
              );
              rows.push(["", "", "PATRIMÔNIO LÍQUIDO", b.totalPL]);
              b.equityAccounts.forEach((i) =>
                rows.push([
                  "",
                  "",
                  `  ${i.account.name}`,
                  i.totalCredit - i.totalDebit,
                ]),
              );
              rows.push([
                "",
                "",
                "  Resultado do Exercício (DRE)",
                b.netIncome,
              ]);
              rows.push([
                "TOTAL DO ATIVO",
                b.totalAtivo,
                "TOTAL PASSIVO + PL",
                b.totalPassivoEPL,
              ]);
              exportToExcel("Balanco_Patrimonial", [
                { sheetName: "Balanço Patrimonial", rows },
              ]);
            }}
            onExportPDF={() => {
              const b = accountingEngine.balanco;
              const body: any[][] = [
                [
                  {
                    content: "ATIVO",
                    colSpan: 2,
                    styles: { fillColor: [219, 234, 254], fontStyle: "bold" },
                  },
                ],
                ["Ativo Circulante", formatCurrency(b.totalAtivoCirculante)],
                ...b.ativoCirculante.map((i): any[] => [
                  `   ${i.account.code} - ${i.account.name}`,
                  formatCurrency(i.totalDebit - i.totalCredit),
                ]),
                [
                  "Ativo Não Circulante",
                  formatCurrency(b.totalAtivoNaoCirculante),
                ],
                ...b.ativoNaoCirculante.map((i): any[] => [
                  `   ${i.account.code} - ${i.account.name}`,
                  formatCurrency(i.totalDebit - i.totalCredit),
                ]),
                [
                  { content: "TOTAL DO ATIVO", styles: { fontStyle: "bold" } },
                  {
                    content: formatCurrency(b.totalAtivo),
                    styles: { fontStyle: "bold" },
                  },
                ],
                [
                  {
                    content: "PASSIVO E PATRIMÔNIO LÍQUIDO",
                    colSpan: 2,
                    styles: { fillColor: [219, 234, 254], fontStyle: "bold" },
                  },
                ],
                [
                  "Passivo Circulante",
                  formatCurrency(b.totalPassivoCirculante),
                ],
                ...b.passivoCirculante.map((i): any[] => [
                  `   ${i.account.code} - ${i.account.name}`,
                  formatCurrency(i.totalCredit - i.totalDebit),
                ]),
                [
                  "Passivo Não Circulante",
                  formatCurrency(b.totalPassivoNaoCirculante),
                ],
                ...b.passivoNaoCirculante.map((i): any[] => [
                  `   ${i.account.code} - ${i.account.name}`,
                  formatCurrency(i.totalCredit - i.totalDebit),
                ]),
                ["Patrimônio Líquido", formatCurrency(b.totalPL)],
                ...b.equityAccounts.map((i): any[] => [
                  `   ${i.account.code} - ${i.account.name}`,
                  formatCurrency(i.totalCredit - i.totalDebit),
                ]),
                [
                  "   Resultado do Exercício (Lucro/Prejuízo)",
                  formatCurrency(b.netIncome),
                ],
                [
                  {
                    content: "TOTAL DO PASSIVO + PL",
                    styles: { fontStyle: "bold" },
                  },
                  {
                    content: formatCurrency(b.totalPassivoEPL),
                    styles: { fontStyle: "bold" },
                  },
                ],
              ];
              exportToPDF(
                "Balanço Patrimonial",
                ["Grupo / Conta Contábil", "Saldo (R$)"],
                body,
              );
            }}
          />
        )}

        {activeTab === "dre" && (
          <DREView
            dre={accountingEngine.dre}
            onExportExcel={() => {
              const d = accountingEngine.dre;
              const rows: any[][] = [
                ["Descrição", "Valor (R$)"],
                ["(+) RECEITA OPERACIONAL BRUTA", d.totalRevenue],
                ...d.revenueAccounts.map((i) => [
                  `  ${i.account.name}`,
                  i.totalCredit - i.totalDebit,
                ]),
                ["(-) CUSTO DAS MERCADORIAS VENDIDAS (CMV)", -d.totalCosts],
                ["(=) LUCRO BRUTO", d.grossProfit],
                ["(-) DESPESAS OPERACIONAIS", -d.totalExpenses],
                ...d.expenseAccounts.map((i) => [
                  `  ${i.account.name}`,
                  -(i.totalDebit - i.totalCredit),
                ]),
                ["(=) RESULTADO LÍQUIDO DO EXERCÍCIO", d.netIncome],
              ];
              exportToExcel("DRE_Demonstracao_Resultado", [
                { sheetName: "DRE", rows },
              ]);
            }}
            onExportPDF={() => {
              const d = accountingEngine.dre;
              const body: any[][] = [
                [
                  "(+) RECEITA OPERACIONAL BRUTA",
                  formatCurrency(d.totalRevenue),
                ],
                ...d.revenueAccounts.map((i): any[] => [
                  `   ${i.account.name}`,
                  formatCurrency(i.totalCredit - i.totalDebit),
                ]),
                [
                  "(-) CUSTO DAS MERCADORIAS VENDIDAS (CMV)",
                  formatCurrency(-d.totalCosts),
                ],
                [
                  {
                    content: "(=) LUCRO BRUTO",
                    styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
                  },
                  {
                    content: formatCurrency(d.grossProfit),
                    styles: { fontStyle: "bold", fillColor: [241, 245, 249] },
                  },
                ],
                ["(-) DESPESAS OPERACIONAIS", formatCurrency(-d.totalExpenses)],
                ...d.expenseAccounts.map((i): any[] => [
                  `   ${i.account.name}`,
                  formatCurrency(-(i.totalDebit - i.totalCredit)),
                ]),
                [
                  {
                    content: "(=) RESULTADO LÍQUIDO DO EXERCÍCIO",
                    styles: { fontStyle: "bold", fillColor: [219, 234, 254] },
                  },
                  {
                    content: formatCurrency(d.netIncome),
                    styles: { fontStyle: "bold", fillColor: [219, 234, 254] },
                  },
                ],
              ];
              exportToPDF(
                "Demonstração do Resultado do Exercício (DRE)",
                ["Estrutura da DRE", "Valor (R$)"],
                body,
              );
            }}
          />
        )}

        {activeTab === "estoque" && (
          <EstoqueView
            inventory={inventory}
            onPurchase={(itemData, paymentAccountCode, date) => {
              const totalCost = itemData.quantity * itemData.unitCost;
              setInventory((prev) => {
                const existing = prev.find(
                  (i) =>
                    i.sku.toLowerCase() === itemData.sku.toLowerCase() ||
                    i.name.toLowerCase() === itemData.name.toLowerCase(),
                );
                if (existing) {
                  const newQty = existing.quantity + itemData.quantity;
                  const newTotalValue =
                    existing.quantity * existing.unitCost + totalCost;
                  const newAvgCost = newTotalValue / newQty;
                  return prev.map((i) =>
                    i.id === existing.id
                      ? { ...i, quantity: newQty, unitCost: newAvgCost }
                      : i,
                  );
                } else {
                  return [...prev, { id: Date.now().toString(), ...itemData }];
                }
              });

              const entry: JournalEntry = {
                id: `est-comp-${Date.now()}`,
                date,
                description: `Compra de Estoque: ${itemData.quantity}x ${itemData.name}`,
                origin: "ESTOQUE",
                lines: [
                  { accountCode: "1.1.04", debit: totalCost, credit: 0 },
                  {
                    accountCode: paymentAccountCode,
                    debit: 0,
                    credit: totalCost,
                  },
                ],
              };
              setEntries((prev) => [...prev, entry]);
              notify(
                "Compra registrada no estoque e contabilizada automaticamente!",
              );
            }}
            onSale={(
              itemId,
              qtySold,
              saleUnitPrice,
              receiveAccountCode,
              date,
            ) => {
              const item = inventory.find((i) => i.id === itemId);
              if (!item || qtySold > item.quantity) {
                notify("Quantidade insuficiente em estoque!", "error");
                return;
              }

              const totalSaleRevenue = qtySold * saleUnitPrice;
              const totalCMV = qtySold * item.unitCost;

              setInventory((prev) =>
                prev.map((i) =>
                  i.id === itemId
                    ? { ...i, quantity: i.quantity - qtySold }
                    : i,
                ),
              );

              const entry: JournalEntry = {
                id: `est-vend-${Date.now()}`,
                date,
                description: `Venda de Mercadorias: ${qtySold}x ${item.name} (Receita + Baixa CMV)`,
                origin: "ESTOQUE",
                lines: [
                  {
                    accountCode: receiveAccountCode,
                    debit: totalSaleRevenue,
                    credit: 0,
                  },
                  { accountCode: "4.1.01", debit: 0, credit: totalSaleRevenue },
                  { accountCode: "5.1.01", debit: totalCMV, credit: 0 },
                  { accountCode: "1.1.04", debit: 0, credit: totalCMV },
                ],
              };
              setEntries((prev) => [...prev, entry]);
              notify(
                "Venda contabilizada (Receita + Baixa de CMV no Estoque)!",
              );
            }}
            onExportExcel={() => {
              const rows: any[][] = [
                [
                  "Código/SKU",
                  "Produto",
                  "Quantidade em Estoque",
                  "Custo Médio Unitário (R$)",
                  "Valor Total em Estoque (R$)",
                ],
              ];
              inventory.forEach((i) =>
                rows.push([
                  i.sku,
                  i.name,
                  i.quantity,
                  i.unitCost,
                  i.quantity * i.unitCost,
                ]),
              );
              exportToExcel("Controle_Estoque", [
                { sheetName: "Posição de Estoque", rows },
              ]);
            }}
            onExportPDF={() => {
              const body: any[][] = inventory.map((i) => [
                i.sku,
                i.name,
                i.quantity.toString(),
                formatCurrency(i.unitCost),
                formatCurrency(i.quantity * i.unitCost),
              ]);
              const totalVal = inventory.reduce(
                (s, i) => s + i.quantity * i.unitCost,
                0,
              );
              exportToPDF(
                "Posição de Controle de Estoque",
                ["SKU", "Produto", "Qtd", "Custo Médio", "Valor Total"],
                body,
                `Valor Total em Estoque: ${formatCurrency(totalVal)}`,
              );
            }}
          />
        )}

        {activeTab === "ativos" && (
          <AtivosView
            assets={assets}
            onAddAsset={(assetData, assetAccountCode, paymentAccountCode) => {
              const newAsset: FixedAsset = {
                id: `ativo-${Date.now()}`,
                ...assetData,
                accumulatedDepreciation: 0,
              };
              setAssets((prev) => [...prev, newAsset]);

              const entry: JournalEntry = {
                id: `lanc-ativo-${Date.now()}`,
                date: assetData.acquisitionDate,
                description: `Aquisição de Ativo Imobilizado: ${assetData.name}`,
                origin: "ATIVO",
                lines: [
                  {
                    accountCode: assetAccountCode,
                    debit: assetData.acquisitionValue,
                    credit: 0,
                  },
                  {
                    accountCode: paymentAccountCode,
                    debit: 0,
                    credit: assetData.acquisitionValue,
                  },
                ],
              };
              setEntries((prev) => [...prev, entry]);
              notify(
                "Ativo imobilizado cadastrado e contabilizado no Livro Diário!",
              );
            }}
            onExportExcel={() => {
              const rows: any[][] = [
                [
                  "Bem / Ativo",
                  "Categoria",
                  "Data Aquisição",
                  "Valor Aquisição (R$)",
                  "Vida Útil (Meses)",
                  "Deprec. Acumulada (R$)",
                  "Valor Contábil Líquido (R$)",
                ],
              ];
              assets.forEach((a) =>
                rows.push([
                  a.name,
                  a.category,
                  formatDate(a.acquisitionDate),
                  a.acquisitionValue,
                  a.usefulLifeMonths,
                  a.accumulatedDepreciation,
                  a.acquisitionValue - a.accumulatedDepreciation,
                ]),
              );
              exportToExcel("Controle_Ativos_Imobilizados", [
                { sheetName: "Ativos", rows },
              ]);
            }}
            onExportPDF={() => {
              const body: any[][] = assets.map((a) => [
                a.name,
                a.category,
                formatDate(a.acquisitionDate),
                formatCurrency(a.acquisitionValue),
                `${a.usefulLifeMonths} m`,
                formatCurrency(a.accumulatedDepreciation),
                formatCurrency(a.acquisitionValue - a.accumulatedDepreciation),
              ]);
              exportToPDF(
                "Controle de Ativos Imobilizados",
                [
                  "Bem",
                  "Categoria",
                  "Aquisição",
                  "Valor Orig.",
                  "Vida Útil",
                  "Deprec. Acum.",
                  "Valor Líquido",
                ],
                body,
              );
            }}
          />
        )}

        {activeTab === "depreciacao" && (
          <DepreciacaoView
            assets={assets}
            onDepreciateMonth={(assetId, date, customMonths = 1) => {
              const asset = assets.find((a) => a.id === assetId);
              if (!asset) return;

              const remainingValue =
                asset.acquisitionValue - asset.accumulatedDepreciation;
              if (remainingValue <= 0.01) {
                notify("Este ativo já está 100% depreciado!", "error");
                return;
              }

              const monthlyDep =
                asset.acquisitionValue / asset.usefulLifeMonths;
              const depAmount = Math.min(
                monthlyDep * customMonths,
                remainingValue,
              );

              setAssets((prev) =>
                prev.map((a) =>
                  a.id === assetId
                    ? {
                        ...a,
                        accumulatedDepreciation:
                          a.accumulatedDepreciation + depAmount,
                      }
                    : a,
                ),
              );

              const entry: JournalEntry = {
                id: `dep-${Date.now()}`,
                date,
                description: `Apropriação de Depreciação (${customMonths} mês/es): ${asset.name}`,
                origin: "DEPRECIACAO",
                lines: [
                  {
                    accountCode: "5.2.04",
                    debit: Number(depAmount.toFixed(2)),
                    credit: 0,
                  },
                  {
                    accountCode: "1.2.99",
                    debit: 0,
                    credit: Number(depAmount.toFixed(2)),
                  },
                ],
              };
              setEntries((prev) => [...prev, entry]);
              notify(
                `Depreciação de ${formatCurrency(depAmount)} contabilizada com sucesso!`,
              );
            }}
            onExportExcel={() => {
              const rows: any[][] = [
                [
                  "Ativo",
                  "Valor Original (R$)",
                  "Vida Útil (Meses)",
                  "Depreciação Mensal (R$)",
                  "Deprec. Acumulada (R$)",
                  "Saldo a Depreciar (R$)",
                ],
              ];
              assets.forEach((a) => {
                const monthly = a.acquisitionValue / a.usefulLifeMonths;
                rows.push([
                  a.name,
                  a.acquisitionValue,
                  a.usefulLifeMonths,
                  monthly,
                  a.accumulatedDepreciation,
                  a.acquisitionValue - a.accumulatedDepreciation,
                ]);
              });
              exportToExcel("Mapa_Depreciacao", [
                { sheetName: "Depreciação", rows },
              ]);
            }}
            onExportPDF={() => {
              const body: any[][] = assets.map((a) => {
                const monthly = a.acquisitionValue / a.usefulLifeMonths;
                return [
                  a.name,
                  formatCurrency(a.acquisitionValue),
                  `${a.usefulLifeMonths} meses`,
                  formatCurrency(monthly),
                  formatCurrency(a.accumulatedDepreciation),
                  formatCurrency(
                    a.acquisitionValue - a.accumulatedDepreciation,
                  ),
                ];
              });
              exportToPDF(
                "Mapa de Controle de Depreciação",
                [
                  "Bem",
                  "Valor Orig.",
                  "Vida Útil",
                  "Quota Mensal",
                  "Deprec. Acum.",
                  "Valor Líquido",
                ],
                body,
              );
            }}
          />
        )}
      </main>

      {/* RODAPÉ */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center gap-2">
            <Save className="w-4 h-4 text-emerald-600" />
            <span>
              Salvamento automático ativo no navegador (LocalStorage). Seus
              lançamentos permanecem salvos para consultas futuras.
            </span>
          </div>
          <div>
            Desenvolvido para Educação Profissional • Curso Técnico em
            Administração
          </div>
        </div>
      </footer>

      {/* MODAL DE AJUDA DIDÁTICA */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-blue-600" />
                Como funciona o Sistema Contábil Didático?
              </h2>
              <button
                onClick={() => setShowHelpModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
              <div className="bg-blue-50 p-3.5 rounded-xl border border-blue-100 text-blue-900">
                <strong>Método das Partidas Dobradas:</strong> Todo lançamento
                exige que a soma dos valores a <strong>Débito</strong> seja
                exatamente igual à soma dos valores a <strong>Crédito</strong>.
              </div>
              <ul className="space-y-2.5 list-disc pl-5">
                <li>
                  <strong>Livro Diário:</strong> É onde você registra os fatos
                  contábeis cronologicamente.
                </li>
                <li>
                  <strong>Livro Razão:</strong> Atualizado automaticamente a
                  cada lançamento do Diário, mostrando o extrato individual de
                  cada conta (razonete).
                </li>
                <li>
                  <strong>Balancete, DRE e Balanço Patrimonial:</strong> Gerados
                  em tempo real! Observe como o Lucro/Prejuízo calculado na DRE
                  transfere-se automaticamente para o Patrimônio Líquido no
                  Balanço Patrimonial, fazendo o Ativo bater com Passivo + PL.
                </li>
                <li>
                  <strong>
                    Módulos Automáticos (Estoque, Ativos e Depreciação):
                  </strong>{" "}
                  Ao registrar uma compra/venda de mercadoria, aquisição de bem
                  ou depreciação mensal nessas abas, o sistema gera os
                  lançamentos contábeis correspondentes no Livro Diário sozinho!
                </li>
                <li>
                  <strong>Exportação e Salvamento:</strong> Todos os dados ficam
                  salvos automaticamente no seu navegador. Em qualquer tela,
                  clique nos botões <strong>PDF</strong> ou{" "}
                  <strong>Excel</strong> para entregar suas atividades ao
                  professor.
                </li>
              </ul>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-sm transition"
              >
                Entendi, vamos praticar!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTE 1: LIVRO DIÁRIO (MODELO SIMPLIFICADO DIDÁTICO)
// ============================================================================

function LivroDiarioView({
  entries,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onExportExcel,
  onExportPDF,
}: {
  entries: JournalEntry[];
  onAddEntry: (e: JournalEntry, isBalanced: boolean) => void;
  onUpdateEntry: (e: JournalEntry, isBalanced: boolean) => void;
  onDeleteEntry: (id: string) => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [debitAccount, setDebitAccount] = useState("1.1.02");
  const [creditAccount, setCreditAccount] = useState("3.1.01");
  const [amount, setAmount] = useState("");
  const [formError, setFormError] = useState("");

  const unbalancedEntriesCount = useMemo(() => {
    return entries.filter((entry) => {
      const d = entry.lines.reduce((s, l) => s + l.debit, 0);
      const c = entry.lines.reduce((s, l) => s + l.credit, 0);
      return Math.abs(d - c) >= 0.005;
    }).length;
  }, [entries]);

  const resetForm = () => {
    setEditingId(null);
    setDescription("");
    setDebitAccount("1.1.02");
    setCreditAccount("3.1.01");
    setAmount("");
    setFormError("");
  };

  const handleEditClick = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setDate(entry.date);
    setDescription(entry.description);
    const dLine = entry.lines.find((l) => l.debit > 0);
    const cLine = entry.lines.find((l) => l.credit > 0);
    setDebitAccount(dLine ? dLine.accountCode : "");
    setCreditAccount(cLine ? cLine.accountCode : "");
    const val = dLine?.debit || cLine?.credit || 0;
    setAmount(val > 0 ? String(val) : "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const numericValue = parseFloat(amount) || 0;

    if (!description.trim()) {
      setFormError("Informe o histórico do lançamento.");
      return;
    }
    if (numericValue <= 0) {
      setFormError("Informe o valor do lançamento maior que zero.");
      return;
    }
    if (!debitAccount && !creditAccount) {
      setFormError("Selecione pelo menos a conta de Débito ou de Crédito.");
      return;
    }

    const formattedLines: JournalEntryLine[] = [];
    if (debitAccount) {
      formattedLines.push({
        accountCode: debitAccount,
        debit: numericValue,
        credit: 0,
      });
    }
    if (creditAccount) {
      formattedLines.push({
        accountCode: creditAccount,
        debit: 0,
        credit: numericValue,
      });
    }

    const isBalanced = Boolean(debitAccount && creditAccount);

    if (editingId) {
      const original = entries.find((e) => e.id === editingId);
      onUpdateEntry(
        {
          id: editingId,
          date,
          description: description.trim(),
          origin: original?.origin || "MANUAL",
          lines: formattedLines,
        },
        isBalanced,
      );
    } else {
      onAddEntry(
        {
          id: `manual-${Date.now()}`,
          date,
          description: description.trim(),
          origin: "MANUAL",
          lines: formattedLines,
        },
        isBalanced,
      );
    }

    resetForm();
  };

  const numericAmount = parseFloat(amount) || 0;
  const isFormBalanced = Boolean(
    debitAccount && creditAccount && numericAmount > 0,
  );
  const canSubmit = Boolean(
    description.trim() && numericAmount > 0 && (debitAccount || creditAccount),
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Livro Diário"
        subtitle="Formato padrão do curso: Data, Histórico, Conta de Débito, Conta de Crédito e Valor."
        onExportExcel={onExportExcel}
        onExportPDF={onExportPDF}
      />

      {unbalancedEntriesCount > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex items-center gap-3 text-amber-900">
          <AlertCircle className="w-6 h-6 text-amber-600 shrink-0" />
          <div className="text-sm">
            <strong>Pendência no Diário:</strong> Existem{" "}
            <strong>{unbalancedEntriesCount} lançamento(s)</strong> sem a conta
            de Débito ou de Crédito preenchida. Clique em{" "}
            <strong>Corrigir</strong> na tabela para completar.
          </div>
        </div>
      )}

      <div
        className={`rounded-2xl shadow-sm border p-5 transition ${
          editingId
            ? "bg-blue-50/40 border-blue-300"
            : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            {editingId ? (
              <Edit3 className="w-5 h-5 text-blue-600" />
            ) : (
              <Plus className="w-5 h-5 text-blue-600" />
            )}
            {editingId
              ? "Corrigir / Editar Lançamento"
              : "Novo Lançamento no Livro Diário"}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-3 py-1 rounded-lg bg-white border border-slate-200"
            >
              Cancelar Edição
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Data
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                required
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Histórico
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Compra de carro à vista"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-blue-700 mb-1">
                Débito (Conta)
              </label>
              <select
                value={debitAccount}
                onChange={(e) => setDebitAccount(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-blue-200 bg-blue-50/40 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">-- Deixar em branco --</option>
                {CHART_OF_ACCOUNTS.map((acc) => (
                  <option key={acc.code} value={acc.code}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-amber-700 mb-1">
                Crédito (Conta)
              </label>
              <select
                value={creditAccount}
                onChange={(e) => setCreditAccount(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-amber-200 bg-amber-50/40 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              >
                <option value="">-- Deixar em branco --</option>
                {CHART_OF_ACCOUNTS.map((acc) => (
                  <option key={acc.code} value={acc.code}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Valor (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-right font-bold bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                required
              />
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 px-3 py-2 rounded-lg border border-rose-200">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-xs text-slate-500">
              {(!debitAccount || !creditAccount) &&
              (debitAccount || creditAccount) ? (
                <span className="text-amber-700 font-medium flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  Você deixou uma conta em branco. O lançamento ficará pendente
                  para correção depois.
                </span>
              ) : (
                <span>
                  Dica: Para lançamentos de Estoque, Ativos ou Depreciação, você
                  também pode usar as abas automáticas.
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={!canSubmit}
              className={`px-5 py-2.5 rounded-xl font-semibold text-sm text-white shadow-sm transition flex items-center gap-2 ${
                !canSubmit
                  ? "bg-slate-300 cursor-not-allowed"
                  : isFormBalanced
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-amber-600 hover:bg-amber-700"
              }`}
            >
              <Save className="w-4 h-4" />
              {editingId
                ? "Salvar Alteração"
                : isFormBalanced
                  ? "Lançar no Diário"
                  : "Salvar com Pendência"}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <h3 className="font-bold text-slate-800 text-sm">
            Registros do Livro Diário ({entries.length})
          </h3>
          <span className="text-xs text-slate-500">
            Modelo Planilha Escolar
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-xs font-bold text-slate-700 uppercase">
                <th className="py-3 px-4 border-r border-slate-200">Data</th>
                <th className="py-3 px-4 border-r border-slate-200">
                  Histórico
                </th>
                <th className="py-3 px-4 border-r border-slate-200 text-blue-800">
                  Débito
                </th>
                <th className="py-3 px-4 border-r border-slate-200 text-amber-800">
                  Crédito
                </th>
                <th className="py-3 px-4 border-r border-slate-200 text-right">
                  Valor
                </th>
                <th className="py-3 px-4 text-center w-24">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Nenhum lançamento registrado ainda. Preencha os campos acima
                    para começar!
                  </td>
                </tr>
              ) : (
                entries.map((entry) => {
                  const debits = entry.lines.filter((l) => l.debit > 0);
                  const credits = entry.lines.filter((l) => l.credit > 0);
                  const totalD = debits.reduce((s, l) => s + l.debit, 0);
                  const totalC = credits.reduce((s, l) => s + l.credit, 0);
                  const isEntryBalanced =
                    Math.abs(totalD - totalC) < 0.005 && totalD > 0;

                  if (debits.length === 2 && credits.length === 2) {
                    return (
                      <React.Fragment key={entry.id}>
                        {[0, 1].map((pairIdx) => {
                          const dAcc = CHART_OF_ACCOUNTS.find(
                            (a) => a.code === debits[pairIdx]?.accountCode,
                          );
                          const cAcc = CHART_OF_ACCOUNTS.find(
                            (a) => a.code === credits[pairIdx]?.accountCode,
                          );
                          return (
                            <tr
                              key={`${entry.id}-${pairIdx}`}
                              className="hover:bg-slate-50"
                            >
                              <td className="py-2.5 px-4 border-r border-slate-200 whitespace-nowrap text-slate-700">
                                {pairIdx === 0 ? formatDate(entry.date) : ""}
                              </td>
                              <td className="py-2.5 px-4 border-r border-slate-200 text-slate-800">
                                {pairIdx === 0 ? (
                                  entry.description
                                ) : (
                                  <span className="text-xs text-slate-400 italic">
                                    ↳ Baixa de CMV no Estoque
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-4 border-r border-slate-200 font-medium text-blue-800">
                                {dAcc?.name}
                              </td>
                              <td className="py-2.5 px-4 border-r border-slate-200 font-medium text-amber-800">
                                {cAcc?.name}
                              </td>
                              <td className="py-2.5 px-4 border-r border-slate-200 text-right font-semibold text-slate-900 whitespace-nowrap">
                                {formatCurrency(debits[pairIdx]?.debit || 0)}
                              </td>
                              <td className="py-2.5 px-4 text-center whitespace-nowrap">
                                {pairIdx === 0 && (
                                  <button
                                    onClick={() => onDeleteEntry(entry.id)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                    title="Excluir lançamento"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    );
                  }

                  const dAcc = debits[0]
                    ? CHART_OF_ACCOUNTS.find(
                        (a) => a.code === debits[0].accountCode,
                      )
                    : null;
                  const cAcc = credits[0]
                    ? CHART_OF_ACCOUNTS.find(
                        (a) => a.code === credits[0].accountCode,
                      )
                    : null;
                  const displayVal = totalD > 0 ? totalD : totalC;

                  return (
                    <tr
                      key={entry.id}
                      className={
                        !isEntryBalanced
                          ? "bg-amber-50/80 hover:bg-amber-100/60"
                          : "hover:bg-slate-50"
                      }
                    >
                      <td className="py-2.5 px-4 border-r border-slate-200 whitespace-nowrap text-slate-700">
                        {formatDate(entry.date)}
                      </td>
                      <td className="py-2.5 px-4 border-r border-slate-200 text-slate-800">
                        <div className="flex items-center gap-2">
                          <span>{entry.description}</span>
                          {!isEntryBalanced && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                              Falta {!dAcc ? "Débito" : "Crédito"}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 border-r border-slate-200 font-medium text-blue-800">
                        {dAcc ? (
                          dAcc.name
                        ) : (
                          <span className="text-rose-500 italic text-xs">
                            -- Pendente --
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 border-r border-slate-200 font-medium text-amber-800">
                        {cAcc ? (
                          cAcc.name
                        ) : (
                          <span className="text-rose-500 italic text-xs">
                            -- Pendente --
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 border-r border-slate-200 text-right font-semibold text-slate-900 whitespace-nowrap">
                        {formatCurrency(displayVal)}
                      </td>
                      <td className="py-2.5 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleEditClick(entry)}
                            className={`p-1.5 rounded-lg transition flex items-center gap-1 text-xs font-semibold ${
                              !isEntryBalanced
                                ? "bg-amber-200 text-amber-900 hover:bg-amber-300 px-2"
                                : "text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                            }`}
                            title="Editar ou corrigir lançamento"
                          >
                            <Edit3 className="w-4 h-4" />
                            {!isEntryBalanced && <span>Corrigir</span>}
                          </button>
                          <button
                            onClick={() => onDeleteEntry(entry.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Excluir lançamento"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTE 2: LIVRO RAZÃO (MODELO RAZONETE DE PLANILHA)
// ============================================================================

function LivroRazaoView({
  ledgerMap,
  onExportExcel,
  onExportPDF,
}: {
  ledgerMap: Record<
    string,
    {
      account: Account;
      movements: {
        entryId: string;
        date: string;
        description: string;
        debit: number;
        credit: number;
        balance: number;
      }[];
      totalDebit: number;
      totalCredit: number;
      finalBalance: number;
      balanceType: "D" | "C" | "ZERO";
    }
  >;
  onExportExcel: () => void;
  onExportPDF: () => void;
}) {
  const activeLedgers = Object.values(ledgerMap).filter(
    (item) => item.movements.length > 0,
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Livro Razão (Razonetes)"
        subtitle="Extrato individual de cada conta com soma das colunas de Débito e Crédito e apuração do Saldo final."
        onExportExcel={onExportExcel}
        onExportPDF={onExportPDF}
      />

      {activeLedgers.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-slate-400">
          Nenhuma conta movimentada ainda. Faça lançamentos no Livro Diário para
          visualizar os razonetes aqui.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {activeLedgers.map((item) => (
            <div
              key={item.account.code}
              className="bg-white rounded-2xl shadow-sm border border-slate-300 overflow-hidden flex flex-col"
            >
              <div className="grid grid-cols-4 bg-slate-100 border-b border-slate-300 text-sm font-bold text-slate-900">
                <div className="py-2.5 px-3 border-r border-slate-300 text-slate-600">
                  Conta
                </div>
                <div className="py-2.5 px-3 col-span-3 text-blue-900">
                  {item.account.name}
                </div>
              </div>

              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-300 text-xs font-bold text-slate-700">
                      <th className="py-2 px-3 border-r border-slate-200">
                        Data
                      </th>
                      <th className="py-2 px-3 border-r border-slate-200">
                        Histórico
                      </th>
                      <th className="py-2 px-3 border-r border-slate-200 text-right text-blue-800">
                        Débito
                      </th>
                      <th className="py-2 px-3 text-right text-amber-800">
                        Crédito
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {item.movements.map((m, idx) => (
                      <tr
                        key={`${m.entryId}-${idx}`}
                        className="hover:bg-slate-50/70"
                      >
                        <td className="py-2 px-3 border-r border-slate-200 whitespace-nowrap text-slate-600">
                          {formatDate(m.date)}
                        </td>
                        <td className="py-2 px-3 border-r border-slate-200 text-slate-800">
                          {m.description}
                        </td>
                        <td className="py-2 px-3 border-r border-slate-200 text-right font-medium text-blue-700 whitespace-nowrap">
                          {m.debit > 0 ? formatCurrency(m.debit) : ""}
                        </td>
                        <td className="py-2 px-3 text-right font-medium text-amber-700 whitespace-nowrap">
                          {m.credit > 0 ? formatCurrency(m.credit) : ""}
                        </td>
                      </tr>
                    ))}

                    <tr className="bg-slate-50/90 border-t-2 border-slate-300 font-semibold text-slate-700">
                      <td className="py-2 px-3 border-r border-slate-200"></td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        Saldo (Soma)
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-right text-blue-800 whitespace-nowrap">
                        {item.totalDebit > 0
                          ? formatCurrency(item.totalDebit)
                          : ""}
                      </td>
                      <td className="py-2 px-3 text-right text-amber-800 whitespace-nowrap">
                        {item.totalCredit > 0
                          ? formatCurrency(item.totalCredit)
                          : ""}
                      </td>
                    </tr>

                    <tr className="bg-blue-50/60 border-t border-slate-300 font-extrabold text-slate-900">
                      <td className="py-2.5 px-3 border-r border-slate-200"></td>
                      <td className="py-2.5 px-3 border-r border-slate-200 text-xs uppercase tracking-wider text-slate-600">
                        Saldo Final
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-200 text-right text-blue-900 whitespace-nowrap">
                        {item.balanceType === "D"
                          ? formatCurrency(item.finalBalance)
                          : ""}
                      </td>
                      <td className="py-2.5 px-3 text-right text-amber-900 whitespace-nowrap">
                        {item.balanceType === "C"
                          ? formatCurrency(item.finalBalance)
                          : ""}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTE 3: BALANCETE DE VERIFICAÇÃO (MODELO SIMPLIFICADO)
// ============================================================================

function BalanceteView({
  trialBalance,
  totals,
  onExportExcel,
  onExportPDF,
}: {
  trialBalance: {
    account: Account;
    totalDebit: number;
    totalCredit: number;
    finalBalance: number;
    balanceType: "D" | "C" | "ZERO";
  }[];
  totals: {
    debitMovement: number;
    creditMovement: number;
    debitBalance: number;
    creditBalance: number;
  };
  onExportExcel: () => void;
  onExportPDF: () => void;
}) {
  const isBalanced =
    Math.abs(totals.debitBalance - totals.creditBalance) < 0.01;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Balancete de Verificação"
        subtitle="Resumo dos saldos finais de todas as contas movimentadas (Colunas de Débito e Crédito)."
        onExportExcel={onExportExcel}
        onExportPDF={onExportPDF}
      />

      <div
        className={`p-4 rounded-2xl border flex items-center justify-between ${
          isBalanced
            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
            : "bg-rose-50 border-rose-200 text-rose-900"
        }`}
      >
        <div className="flex items-center gap-3">
          {isBalanced ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          ) : (
            <AlertCircle className="w-6 h-6 text-rose-600" />
          )}
          <div>
            <p className="font-bold text-sm">
              {isBalanced
                ? "Balancete Equilibrado!"
                : "Atenção: Diferença encontrada no Balancete!"}
            </p>
            <p className="text-xs opacity-80">
              {isBalanced
                ? "A soma dos saldos devedores é exatamente igual à soma dos saldos credores."
                : `Existe uma diferença de ${formatCurrency(Math.abs(totals.debitBalance - totals.creditBalance))}. Verifique os lançamentos pendentes no Livro Diário.`}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-300 overflow-hidden max-w-3xl mx-auto">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-xs font-bold text-slate-700 uppercase">
                <th className="py-3 px-4 border-r border-slate-200">Conta</th>
                <th className="py-3 px-4 border-r border-slate-200 text-right text-blue-800 w-44">
                  Débito
                </th>
                <th className="py-3 px-4 text-right text-amber-800 w-44">
                  Crédito
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {trialBalance.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-400">
                    Nenhum saldo disponível. Registre lançamentos no Livro
                    Diário.
                  </td>
                </tr>
              ) : (
                trialBalance.map((item) => (
                  <tr key={item.account.code} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 border-r border-slate-200 font-medium text-slate-900">
                      {item.account.name}
                    </td>
                    <td className="py-2.5 px-4 border-r border-slate-200 text-right font-semibold text-blue-800 whitespace-nowrap">
                      {item.balanceType === "D"
                        ? formatCurrency(item.finalBalance)
                        : ""}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-amber-800 whitespace-nowrap">
                      {item.balanceType === "C"
                        ? formatCurrency(item.finalBalance)
                        : ""}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {trialBalance.length > 0 && (
              <tfoot>
                <tr className="bg-slate-100 border-t-2 border-slate-400 font-extrabold text-slate-900 text-sm">
                  <td className="py-3 px-4 border-r border-slate-200">Saldo</td>
                  <td className="py-3 px-4 border-r border-slate-200 text-right text-blue-900 whitespace-nowrap">
                    {formatCurrency(totals.debitBalance)}
                  </td>
                  <td className="py-3 px-4 text-right text-amber-900 whitespace-nowrap">
                    {formatCurrency(totals.creditBalance)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTE 4: BALANÇO PATRIMONIAL
// ============================================================================

function BalancoPatrimonialView({
  balanco,
  onExportExcel,
  onExportPDF,
}: {
  balanco: {
    ativoCirculante: any[];
    ativoNaoCirculante: any[];
    totalAtivoCirculante: number;
    totalAtivoNaoCirculante: number;
    totalAtivo: number;
    passivoCirculante: any[];
    passivoNaoCirculante: any[];
    totalPassivoCirculante: number;
    totalPassivoNaoCirculante: number;
    equityAccounts: any[];
    totalPLBase: number;
    netIncome: number;
    totalPL: number;
    totalPassivoEPL: number;
  };
  onExportExcel: () => void;
  onExportPDF: () => void;
}) {
  const isBalanced =
    Math.abs(balanco.totalAtivo - balanco.totalPassivoEPL) < 0.01;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Balanço Patrimonial"
        subtitle="Demonstração da posição patrimonial e financeira: Bens e Direitos (Ativo) vs. Obrigações e Capital Próprio (Passivo + PL)."
        onExportExcel={onExportExcel}
        onExportPDF={onExportPDF}
      />

      <div
        className={`p-4 rounded-2xl border flex items-center justify-between ${
          isBalanced
            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
            : "bg-rose-50 border-rose-200 text-rose-900"
        }`}
      >
        <div className="flex items-center gap-3">
          {isBalanced ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          ) : (
            <AlertCircle className="w-6 h-6 text-rose-600" />
          )}
          <div>
            <p className="font-bold text-sm">
              {isBalanced
                ? "Equação Fundamental da Contabilidade Satisfeita (Ativo = Passivo + PL)"
                : "Balanço Patrimonial Desequilibrado"}
            </p>
            <p className="text-xs opacity-80">
              Total do Ativo:{" "}
              <strong>{formatCurrency(balanco.totalAtivo)}</strong> | Total do
              Passivo + PL:{" "}
              <strong>{formatCurrency(balanco.totalPassivoEPL)}</strong>
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-blue-900 text-white px-5 py-3.5 font-bold text-sm uppercase tracking-wider flex justify-between">
            <span>ATIVO (Bens e Direitos)</span>
            <span>{formatCurrency(balanco.totalAtivo)}</span>
          </div>
          <div className="p-5 space-y-5 flex-1 text-sm">
            <div>
              <div className="flex justify-between font-bold text-slate-800 border-b border-slate-200 pb-1.5 mb-2">
                <span>ATIVO CIRCULANTE</span>
                <span>{formatCurrency(balanco.totalAtivoCirculante)}</span>
              </div>
              {balanco.ativoCirculante.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Sem saldo no Ativo Circulante
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {balanco.ativoCirculante.map((item) => (
                    <li
                      key={item.account.code}
                      className="flex justify-between text-slate-600 pl-3"
                    >
                      <span>
                        {item.account.code} - {item.account.name}
                      </span>
                      <span className="font-medium text-slate-900">
                        {formatCurrency(item.totalDebit - item.totalCredit)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <div className="flex justify-between font-bold text-slate-800 border-b border-slate-200 pb-1.5 mb-2">
                <span>ATIVO NÃO CIRCULANTE</span>
                <span>{formatCurrency(balanco.totalAtivoNaoCirculante)}</span>
              </div>
              {balanco.ativoNaoCirculante.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Sem saldo no Ativo Não Circulante
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {balanco.ativoNaoCirculante.map((item) => {
                    const val = item.totalDebit - item.totalCredit;
                    return (
                      <li
                        key={item.account.code}
                        className={`flex justify-between pl-3 ${val < 0 ? "text-rose-600" : "text-slate-600"}`}
                      >
                        <span>
                          {item.account.code} - {item.account.name}
                        </span>
                        <span className="font-medium">
                          {formatCurrency(val)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
          <div className="bg-blue-50 border-t border-blue-200 px-5 py-3.5 flex justify-between font-extrabold text-blue-950 text-base">
            <span>TOTAL DO ATIVO</span>
            <span>{formatCurrency(balanco.totalAtivo)}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-slate-800 text-white px-5 py-3.5 font-bold text-sm uppercase tracking-wider flex justify-between">
            <span>PASSIVO E PATRIMÔNIO LÍQUIDO</span>
            <span>{formatCurrency(balanco.totalPassivoEPL)}</span>
          </div>
          <div className="p-5 space-y-5 flex-1 text-sm">
            <div>
              <div className="flex justify-between font-bold text-slate-800 border-b border-slate-200 pb-1.5 mb-2">
                <span>PASSIVO CIRCULANTE</span>
                <span>{formatCurrency(balanco.totalPassivoCirculante)}</span>
              </div>
              {balanco.passivoCirculante.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Sem obrigações circulantes
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {balanco.passivoCirculante.map((item) => (
                    <li
                      key={item.account.code}
                      className="flex justify-between text-slate-600 pl-3"
                    >
                      <span>
                        {item.account.code} - {item.account.name}
                      </span>
                      <span className="font-medium text-slate-900">
                        {formatCurrency(item.totalCredit - item.totalDebit)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <div className="flex justify-between font-bold text-slate-800 border-b border-slate-200 pb-1.5 mb-2">
                <span>PASSIVO NÃO CIRCULANTE</span>
                <span>{formatCurrency(balanco.totalPassivoNaoCirculante)}</span>
              </div>
              {balanco.passivoNaoCirculante.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Sem obrigações a longo prazo
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {balanco.passivoNaoCirculante.map((item) => (
                    <li
                      key={item.account.code}
                      className="flex justify-between text-slate-600 pl-3"
                    >
                      <span>
                        {item.account.code} - {item.account.name}
                      </span>
                      <span className="font-medium text-slate-900">
                        {formatCurrency(item.totalCredit - item.totalDebit)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <div className="flex justify-between font-bold text-slate-800 border-b border-slate-200 pb-1.5 mb-2">
                <span>PATRIMÔNIO LÍQUIDO</span>
                <span>{formatCurrency(balanco.totalPL)}</span>
              </div>
              <ul className="space-y-1.5">
                {balanco.equityAccounts.map((item) => (
                  <li
                    key={item.account.code}
                    className="flex justify-between text-slate-600 pl-3"
                  >
                    <span>
                      {item.account.code} - {item.account.name}
                    </span>
                    <span className="font-medium text-slate-900">
                      {formatCurrency(item.totalCredit - item.totalDebit)}
                    </span>
                  </li>
                ))}
                <li className="flex justify-between pl-3 pt-1 border-t border-dashed border-slate-200">
                  <span className="font-medium text-slate-700">
                    Resultado do Exercício (DRE)
                  </span>
                  <span
                    className={`font-bold ${balanco.netIncome >= 0 ? "text-emerald-600" : "text-rose-600"}`}
                  >
                    {formatCurrency(balanco.netIncome)}
                  </span>
                </li>
              </ul>
            </div>
          </div>
          <div className="bg-slate-100 border-t border-slate-300 px-5 py-3.5 flex justify-between font-extrabold text-slate-900 text-base">
            <span>TOTAL PASSIVO + PL</span>
            <span>{formatCurrency(balanco.totalPassivoEPL)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTE 5: DEMONSTRAÇÃO DO RESULTADO DO EXERCÍCIO (DRE)
// ============================================================================

function DREView({
  dre,
  onExportExcel,
  onExportPDF,
}: {
  dre: {
    revenueAccounts: any[];
    costAccounts: any[];
    expenseAccounts: any[];
    totalRevenue: number;
    totalCosts: number;
    grossProfit: number;
    totalExpenses: number;
    netIncome: number;
  };
  onExportExcel: () => void;
  onExportPDF: () => void;
}) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Demonstração do Resultado do Exercício (DRE)"
        subtitle="Confronto entre Receitas, Custos e Despesas para apurar o Lucro ou Prejuízo Líquido do período."
        onExportExcel={onExportExcel}
        onExportPDF={onExportPDF}
      />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden max-w-3xl mx-auto">
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <span className="font-bold text-sm uppercase tracking-wider">
            Estrutura Dedutiva da DRE
          </span>
          <span className="text-xs text-slate-400">Regime de Competência</span>
        </div>

        <div className="divide-y divide-slate-100 text-sm">
          <div className="p-5 bg-emerald-50/30">
            <div className="flex justify-between font-bold text-emerald-900 text-base mb-2">
              <span>(+) RECEITA OPERACIONAL BRUTA</span>
              <span>{formatCurrency(dre.totalRevenue)}</span>
            </div>
            {dre.revenueAccounts.map((acc) => (
              <div
                key={acc.account.code}
                className="flex justify-between text-slate-600 pl-4 py-1"
              >
                <span>
                  {acc.account.code} - {acc.account.name}
                </span>
                <span>{formatCurrency(acc.totalCredit - acc.totalDebit)}</span>
              </div>
            ))}
          </div>

          <div className="p-5">
            <div className="flex justify-between font-bold text-rose-800 mb-1">
              <span>(-) CUSTO DAS MERCADORIAS VENDIDAS (CMV)</span>
              <span>{formatCurrency(-dre.totalCosts)}</span>
            </div>
            {dre.costAccounts.map((acc) => (
              <div
                key={acc.account.code}
                className="flex justify-between text-slate-500 pl-4 text-xs"
              >
                <span>
                  {acc.account.code} - {acc.account.name}
                </span>
                <span>
                  {formatCurrency(-(acc.totalDebit - acc.totalCredit))}
                </span>
              </div>
            ))}
          </div>

          <div className="px-5 py-3.5 bg-slate-100 flex justify-between font-extrabold text-slate-900 text-base">
            <span>(=) LUCRO BRUTO</span>
            <span>{formatCurrency(dre.grossProfit)}</span>
          </div>

          <div className="p-5">
            <div className="flex justify-between font-bold text-rose-800 mb-2">
              <span>(-) DESPESAS OPERACIONAIS</span>
              <span>{formatCurrency(-dre.totalExpenses)}</span>
            </div>
            {dre.expenseAccounts.length === 0 ? (
              <p className="text-xs text-slate-400 pl-4 italic">
                Nenhuma despesa operacional lançada no período.
              </p>
            ) : (
              dre.expenseAccounts.map((acc) => (
                <div
                  key={acc.account.code}
                  className="flex justify-between text-slate-600 pl-4 py-1"
                >
                  <span>
                    {acc.account.code} - {acc.account.name}
                  </span>
                  <span>
                    {formatCurrency(-(acc.totalDebit - acc.totalCredit))}
                  </span>
                </div>
              ))
            )}
          </div>

          <div
            className={`px-6 py-5 flex justify-between items-center font-extrabold text-lg ${
              dre.netIncome >= 0
                ? "bg-emerald-600 text-white"
                : "bg-rose-600 text-white"
            }`}
          >
            <span>
              {dre.netIncome >= 0
                ? "(=) LUCRO LÍQUIDO DO EXERCÍCIO"
                : "(=) PREJUÍZO LÍQUIDO DO EXERCÍCIO"}
            </span>
            <span>{formatCurrency(dre.netIncome)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTE 6: CONTROLE DE ESTOQUE (COM CONTABILIZAÇÃO AUTOMÁTICA)
// ============================================================================

function EstoqueView({
  inventory,
  onPurchase,
  onSale,
  onExportExcel,
  onExportPDF,
}: {
  inventory: InventoryItem[];
  onPurchase: (
    item: { name: string; sku: string; quantity: number; unitCost: number },
    paymentAccountCode: string,
    date: string,
  ) => void;
  onSale: (
    itemId: string,
    qtySold: number,
    saleUnitPrice: number,
    receiveAccountCode: string,
    date: string,
  ) => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}) {
  const [mode, setMode] = useState<"COMPRA" | "VENDA">("COMPRA");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const [sku, setSku] = useState("PROD-001");
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [unitCost, setUnitCost] = useState("");
  const [paymentAcc, setPaymentAcc] = useState("2.1.01");

  const [selectedItemId, setSelectedItemId] = useState("");
  const [saleQty, setSaleQty] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [receiveAcc, setReceiveAcc] = useState("1.1.02");

  const handlePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = parseFloat(qty);
    const c = parseFloat(unitCost);
    if (!name.trim() || q <= 0 || c <= 0) return;

    onPurchase(
      { sku: sku.trim() || "SKU", name: name.trim(), quantity: q, unitCost: c },
      paymentAcc,
      date,
    );
    setName("");
    setQty("");
    setUnitCost("");
  };

  const handleSaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = parseFloat(saleQty);
    const p = parseFloat(salePrice);
    if (!selectedItemId || q <= 0 || p <= 0) return;

    onSale(selectedItemId, q, p, receiveAcc, date);
    setSaleQty("");
    setSalePrice("");
  };

  const totalInventoryValue = inventory.reduce(
    (sum, i) => sum + i.quantity * i.unitCost,
    0,
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Controle de Estoque (Custo Médio Ponderado)"
        subtitle="Toda compra ou venda registrada aqui gera automaticamente os lançamentos contábeis no Livro Diário (incluindo baixa de CMV)."
        onExportExcel={onExportExcel}
        onExportPDF={onExportPDF}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
          <div className="flex rounded-xl bg-slate-100 p-1 mb-5">
            <button
              type="button"
              onClick={() => setMode("COMPRA")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                mode === "COMPRA"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              + Entrada (Compra)
            </button>
            <button
              type="button"
              onClick={() => setMode("VENDA")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                mode === "VENDA"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              - Saída (Venda)
            </button>
          </div>

          {mode === "COMPRA" ? (
            <form
              onSubmit={handlePurchaseSubmit}
              className="space-y-3.5 text-sm"
            >
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Data da Compra
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Código
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Produto / Mercadoria
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Notebook Dell"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Quantidade
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="10"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Custo Unitário (R$)
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="1500,00"
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Forma de Pagamento (Crédito)
                </label>
                <select
                  value={paymentAcc}
                  onChange={(e) => setPaymentAcc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="2.1.01">Fornecedores (A Prazo)</option>
                  <option value="1.1.02">Banco (À Vista)</option>
                  <option value="1.1.01">Caixa (Dinheiro)</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition"
              >
                Registrar Compra e Contabilizar
              </button>
            </form>
          ) : (
            <form onSubmit={handleSaleSubmit} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Data da Venda
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Selecione o Produto
                </label>
                <select
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  required
                >
                  <option value="">-- Escolha um item --</option>
                  {inventory.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} (Disp: {item.quantity} | Custo:{" "}
                      {formatCurrency(item.unitCost)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Qtd. Vendida
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="2"
                    value={saleQty}
                    onChange={(e) => setSaleQty(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Preço Venda Unit. (R$)
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="2500,00"
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Forma de Recebimento (Débito)
                </label>
                <select
                  value={receiveAcc}
                  onChange={(e) => setReceiveAcc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="1.1.02">Banco (PIX / Cartão)</option>
                  <option value="1.1.01">Caixa (Dinheiro)</option>
                  <option value="1.1.03">
                    Clientes (Duplicatas a Receber)
                  </option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition"
              >
                Registrar Venda + Baixar CMV
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <h3 className="font-bold text-slate-800 text-sm">
              Ficha de Controle de Estoque
            </h3>
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Saldo Total: {formatCurrency(totalInventoryValue)}
            </span>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                  <th className="py-3 px-4">Código</th>
                  <th className="py-3 px-4">Produto</th>
                  <th className="py-3 px-4 text-right">Saldo Qtd</th>
                  <th className="py-3 px-4 text-right">Custo Médio</th>
                  <th className="py-3 px-4 text-right">Valor Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {inventory.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center text-slate-400"
                    >
                      Nenhuma mercadoria em estoque. Registre uma entrada ao
                      lado!
                    </td>
                  </tr>
                ) : (
                  inventory.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-xs text-slate-500">
                        {item.sku}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {item.name}
                      </td>
                      <td className="py-3 px-4 text-right font-bold">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-600">
                        {formatCurrency(item.unitCost)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-blue-800">
                        {formatCurrency(item.quantity * item.unitCost)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTE 7: CONTROLE DE ATIVOS IMOBILIZADOS
// ============================================================================

function AtivosView({
  assets,
  onAddAsset,
  onExportExcel,
  onExportPDF,
}: {
  assets: FixedAsset[];
  onAddAsset: (
    assetData: {
      name: string;
      category: string;
      acquisitionDate: string;
      acquisitionValue: number;
      usefulLifeMonths: number;
    },
    assetAccountCode: string,
    paymentAccountCode: string,
  ) => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}) {
  const [name, setName] = useState("");
  const [assetAccountCode, setAssetAccountCode] = useState("1.2.04");
  const [acquisitionDate, setAcquisitionDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [acquisitionValue, setAcquisitionValue] = useState("");
  const [usefulLifeMonths, setUsefulLifeMonths] = useState("60");
  const [paymentAccountCode, setPaymentAccountCode] = useState("1.1.02");

  const categoryLabels: Record<
    string,
    { label: string; defaultMonths: string }
  > = {
    "1.2.01": { label: "Imóveis", defaultMonths: "300" },
    "1.2.02": { label: "Veículos", defaultMonths: "60" },
    "1.2.03": { label: "Móveis e Utensílios", defaultMonths: "120" },
    "1.2.04": { label: "Computadores e Periféricos", defaultMonths: "60" },
    "1.2.05": { label: "Máquinas e Equipamentos", defaultMonths: "120" },
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(acquisitionValue);
    const months = parseInt(usefulLifeMonths, 10);
    if (!name.trim() || val <= 0 || months <= 0) return;

    onAddAsset(
      {
        name: name.trim(),
        category: categoryLabels[assetAccountCode]?.label || "Imobilizado",
        acquisitionDate,
        acquisitionValue: val,
        usefulLifeMonths: months,
      },
      assetAccountCode,
      paymentAccountCode,
    );
    setName("");
    setAcquisitionValue("");
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Controle de Ativos Imobilizados"
        subtitle="Cadastro patrimonial de bens permanentes com contabilização automática no Ativo Não Circulante."
        onExportExcel={onExportExcel}
        onExportPDF={onExportPDF}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
          <h3 className="font-bold text-slate-800 text-sm mb-4">
            Cadastrar Novo Bem / Ativo
          </h3>
          <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Descrição do Bem
              </label>
              <input
                type="text"
                placeholder="Ex: Caminhão Baú 3/4"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Conta Contábil do Ativo (Débito)
              </label>
              <select
                value={assetAccountCode}
                onChange={(e) => {
                  const code = e.target.value;
                  setAssetAccountCode(code);
                  if (categoryLabels[code])
                    setUsefulLifeMonths(categoryLabels[code].defaultMonths);
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                <option value="1.2.01">
                  Imóveis (Vida útil padrão: 300 meses)
                </option>
                <option value="1.2.02">
                  Veículos (Vida útil padrão: 60 meses)
                </option>
                <option value="1.2.03">
                  Móveis e Utensílios (Vida útil padrão: 120 meses)
                </option>
                <option value="1.2.04">
                  Computadores e Periféricos (Vida útil padrão: 60 meses)
                </option>
                <option value="1.2.05">
                  Máquinas e Equipamentos (Vida útil padrão: 120 meses)
                </option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Data Aquisição
                </label>
                <input
                  type="date"
                  value={acquisitionDate}
                  onChange={(e) => setAcquisitionDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Vida Útil (Meses)
                </label>
                <input
                  type="number"
                  min="1"
                  value={usefulLifeMonths}
                  onChange={(e) => setUsefulLifeMonths(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Valor de Aquisição (R$)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="85000,00"
                value={acquisitionValue}
                onChange={(e) => setAcquisitionValue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Origem do Recurso (Crédito)
              </label>
              <select
                value={paymentAccountCode}
                onChange={(e) => setPaymentAccountCode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                <option value="1.1.02">Banco (À Vista)</option>
                <option value="1.1.01">Caixa (Dinheiro)</option>
                <option value="2.1.04">Contas a Pagar (Curto Prazo)</option>
                <option value="2.2.02">Contas a Pagar LP (Longo Prazo)</option>
                <option value="2.2.01">Empréstimos e Financiamentos LP</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition"
            >
              Cadastrar e Contabilizar Ativo
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 bg-slate-50">
            <h3 className="font-bold text-slate-800 text-sm">
              Bens Patrimoniais Cadastrados ({assets.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                  <th className="py-3 px-4">Bem / Ativo</th>
                  <th className="py-3 px-4">Categoria</th>
                  <th className="py-3 px-4">Aquisição</th>
                  <th className="py-3 px-4 text-right">Valor Original</th>
                  <th className="py-3 px-4 text-right">Deprec. Acum.</th>
                  <th className="py-3 px-4 text-right">Valor Líquido</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {assets.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-slate-400"
                    >
                      Nenhum ativo cadastrado no controle patrimonial.
                    </td>
                  </tr>
                ) : (
                  assets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {asset.name}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {asset.category}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {formatDate(asset.acquisitionDate)}
                      </td>
                      <td className="py-3 px-4 text-right font-medium">
                        {formatCurrency(asset.acquisitionValue)}
                      </td>
                      <td className="py-3 px-4 text-right text-rose-600">
                        {formatCurrency(asset.accumulatedDepreciation)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-blue-800">
                        {formatCurrency(
                          asset.acquisitionValue -
                            asset.accumulatedDepreciation,
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTE 8: CONTROLE DE DEPRECIAÇÃO LINEAR
// ============================================================================

function DepreciacaoView({
  assets,
  onDepreciateMonth,
  onExportExcel,
  onExportPDF,
}: {
  assets: FixedAsset[];
  onDepreciateMonth: (
    assetId: string,
    date: string,
    customMonths?: number,
  ) => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}) {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [monthsToApply, setMonthsToApply] = useState<Record<string, number>>(
    {},
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Controle de Depreciação (Método Linear)"
        subtitle="Cálculo da quota mensal de desgaste (Valor ÷ Vida Útil) com lançamento automático em Despesa e Depreciação Acumulada."
        onExportExcel={onExportExcel}
        onExportPDF={onExportPDF}
      />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs text-slate-600">
          <strong>Fórmula Linear:</strong> Quota Mensal = Valor de Aquisição ÷
          Meses de Vida Útil
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-700">
            Data da Apropriação Contábil:
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                <th className="py-3 px-4">Bem / Ativo</th>
                <th className="py-3 px-4 text-right">Valor Original</th>
                <th className="py-3 px-4 text-center">Vida Útil</th>
                <th className="py-3 px-4 text-right">Quota Mensal</th>
                <th className="py-3 px-4 text-right">Deprec. Acumulada</th>
                <th className="py-3 px-4 text-right">Saldo Líquido</th>
                <th className="py-3 px-4 text-center">Lançar Depreciação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {assets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Cadastre bens na aba "Controle de Ativos" para calcular a
                    depreciação aqui.
                  </td>
                </tr>
              ) : (
                assets.map((asset) => {
                  const monthlyQuota =
                    asset.acquisitionValue / asset.usefulLifeMonths;
                  const netValue =
                    asset.acquisitionValue - asset.accumulatedDepreciation;
                  const months = monthsToApply[asset.id] || 1;
                  const isFullyDepreciated = netValue <= 0.01;

                  return (
                    <tr key={asset.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {asset.name}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {formatCurrency(asset.acquisitionValue)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {asset.usefulLifeMonths} m
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-amber-700">
                        {formatCurrency(monthlyQuota)}/mês
                      </td>
                      <td className="py-3 px-4 text-right text-rose-600 font-semibold">
                        {formatCurrency(asset.accumulatedDepreciation)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">
                        {formatCurrency(netValue)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {isFullyDepreciated ? (
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                            100% Depreciado
                          </span>
                        ) : (
                          <div className="flex items-center justify-center gap-1.5">
                            <input
                              type="number"
                              min="1"
                              max={asset.usefulLifeMonths}
                              value={months}
                              onChange={(e) =>
                                setMonthsToApply((prev) => ({
                                  ...prev,
                                  [asset.id]: Math.max(
                                    1,
                                    parseInt(e.target.value, 10) || 1,
                                  ),
                                }))
                              }
                              className="w-14 px-2 py-1 rounded-lg border border-slate-300 text-center text-xs font-bold"
                              title="Quantidade de meses a depreciar"
                            />
                            <button
                              onClick={() =>
                                onDepreciateMonth(asset.id, date, months)
                              }
                              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition whitespace-nowrap"
                            >
                              Depreciar ({months}m)
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENTE REUTILIZÁVEL DE CABEÇALHO DE SEÇÃO COM BOTÕES PDF / EXCEL
// ============================================================================

function SectionHeader({
  title,
  subtitle,
  onExportExcel,
  onExportPDF,
}: {
  title: string;
  subtitle: string;
  onExportExcel: () => void;
  onExportPDF: () => void;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>
      </div>
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={onExportPDF}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition"
        >
          <FileText className="w-4 h-4" />
          Exportar PDF
        </button>
        <button
          onClick={onExportExcel}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"
        >
          <Download className="w-4 h-4" />
          Exportar Excel
        </button>
      </div>
    </div>
  );
}
