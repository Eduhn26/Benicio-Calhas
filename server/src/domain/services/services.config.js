module.exports = {
  // 1) Calha residencial (beiral) — volume
  CALHA_BEIRAL: {
    name: 'Calha Residencial (Beiral)',
    complexity: 'BAIXA',
    unit: 'm',
    basePricePerMeter: 90,        // faixa 70–110
    accessoriesPercent: 0.06,     // 5–7%
    marginPercent: 0.35,          // volume
    minimumPrice: 600,

    // ✅ Rebites ✅ Parafusos ✅ Suportes ✅ Silicone ❌ PU ❌ Fita butílica
    materialsRules: [
      // Base (calha / chapa)
      { id: 'CHAPA_GALV_043', name: 'Chapa Galvanizada 0,43mm', unit: 'm2', qtyPerM: 1, round: 'ceil' },

      // Vedação
      { id: 'SILICONE_NEUTRO', name: 'Silicone Neutro', unit: 'tubo', qtyPerM: 0.06, round: 'ceil' },

      // Fixação
      { id: 'REBITE_4MM', name: 'Rebites Alumínio 4,0mm', unit: 'un', qtyPerM: 3, round: 'ceil' },
      { id: 'PARAFUSO', name: 'Parafusos (diversos)', unit: 'un', qtyPerM: 2, round: 'ceil', when: { any: ['manyJoints'] } },

      // Suportes
      { id: 'SUPORTE_CALHA', name: 'Suportes / Ganchos de Calha', unit: 'un', qtyPerM: 1, round: 'ceil' }
    ]
  },

  // 2) Rufos — técnico
  RUFO: {
    name: 'Rufos',
    complexity: 'MEDIA',
    unit: 'm',
    basePricePerMeter: 95,        // ajuste se quiser
    accessoriesPercent: 0.09,     // 7–10%
    marginPercent: 0.45,
    minimumPrice: 600,

    // ✅ Rebites ✅ Parafusos ⚠️ Suportes ⚠️ Silicone ✅ PU ⚠️ Fita butílica (telha metálica)
    materialsRules: [
      { id: 'CHAPA_GALV_043', name: 'Chapa Galvanizada 0,43mm', unit: 'm2', qtyPerM: 1, round: 'ceil' },

      { id: 'PU_CINZA', name: 'Silicone PU Cinza', unit: 'tubo', qtyPerM: 0.10, round: 'ceil' }, // 1 tubo/10m
      { id: 'REBITE_4MM', name: 'Rebites Alumínio 4,0mm', unit: 'un', qtyPerM: 3, round: 'ceil' },

      { id: 'PARAFUSO', name: 'Parafusos (diversos)', unit: 'un', qtyPerM: 2, round: 'ceil', when: { any: ['manyJoints'] } },

      { id: 'FITA_BUTILICA', name: 'Fita Butílica', unit: 'rolo', qtyPerM: 0.04, round: 'ceil', when: { any: ['metalRoof'] } },

      { id: 'SUPORTE_RUFO', name: 'Suportes (quando necessário)', unit: 'un', qtyPerM: 0.2, round: 'ceil', when: { any: ['difficultAccess'] } }
    ]
  },

  // 3) Pingadeiras — volume
  PINGADEIRA: {
    name: 'Pingadeiras',
    complexity: 'BAIXA',
    unit: 'm',
    basePricePerMeter: 65,        // faixa 45–85
    accessoriesPercent: 0.05,     // 4–6%
    marginPercent: 0.35,
    minimumPrice: 600,

    // ✅ Silicone ⚠️ Rebites (se metálica) ⚠️ Parafusos ❌ Suportes ❌ PU ❌ Fita butílica
    materialsRules: [
      { id: 'CHAPA_GALV_043', name: 'Chapa Galvanizada 0,43mm', unit: 'm2', qtyPerM: 1, round: 'ceil' },
      { id: 'SILICONE_NEUTRO', name: 'Silicone Neutro', unit: 'tubo', qtyPerM: 0.05, round: 'ceil' },

      { id: 'REBITE_4MM', name: 'Rebites Alumínio 4,0mm (se metálica)', unit: 'un', qtyPerM: 2, round: 'ceil', when: { any: ['metalRoof'] } },
      { id: 'PARAFUSO', name: 'Parafusos (quando necessário)', unit: 'un', qtyPerM: 2, round: 'ceil', when: { any: ['manyJoints'] } }
    ]
  },

  // 4) Condutores — volume
  CONDUTOR: {
    name: 'Condutores (Tubos de descida)',
    complexity: 'BAIXA_MEDIA',
    unit: 'm',
    basePricePerMeter: 70,        // faixa 50–90
    accessoriesPercent: 0.06,     // 5–7%
    marginPercent: 0.35,
    minimumPrice: 600,

    // ⚠️ Rebites ⚠️ Parafusos ⚠️ Abraçadeiras ⚠️ Silicone (emendas) ❌ PU ❌ Fita butílica
    materialsRules: [
      { id: 'TUBO_CONDUTOR', name: 'Tubo Condutor (Descida)', unit: 'm', qtyPerM: 1, round: 'ceil' },

      { id: 'ABRACADEIRA', name: 'Abraçadeiras / Suportes', unit: 'un', qtyPerM: 0.6, round: 'ceil' },

      { id: 'SILICONE_NEUTRO', name: 'Silicone Neutro (emendas)', unit: 'tubo', qtyPerM: 0.03, round: 'ceil', when: { any: ['manyJoints'] } },

      { id: 'REBITE_4MM', name: 'Rebites Alumínio 4,0mm (quando necessário)', unit: 'un', qtyPerM: 2, round: 'ceil', when: { any: ['manyJoints'] } },
      { id: 'PARAFUSO', name: 'Parafusos (quando necessário)', unit: 'un', qtyPerM: 2, round: 'ceil', when: { any: ['manyJoints'] } }
    ]
  },

  // 5) Calha embutida — alto risco
  CALHA_EMBUTIDA: {
    name: 'Calha Embutida',
    complexity: 'ALTA',
    unit: 'm',
    basePricePerMeter: 160,       // faixa 120–200
    accessoriesPercent: 0.12,     // 10–15%
    marginPercent: 0.60,          // alto risco
    minimumPrice: 1200,

    // ✅ Rebites ✅ Parafusos ⚠️ Silicone (acabamento) ✅ PU ✅ Fita butílica
    materialsRules: [
      { id: 'CHAPA_GALV_050', name: 'Chapa Galvanizada 0,50mm', unit: 'm2', qtyPerM: 1, round: 'ceil' },

      { id: 'PU_CINZA', name: 'Silicone PU Cinza', unit: 'tubo', qtyPerM: 0.12, round: 'ceil' },
      { id: 'FITA_BUTILICA', name: 'Fita Butílica', unit: 'rolo', qtyPerM: 0.05, round: 'ceil' },

      { id: 'REBITE_4MM', name: 'Rebites Alumínio 4,0mm', unit: 'un', qtyPerM: 4, round: 'ceil' },
      { id: 'PARAFUSO', name: 'Parafusos (diversos)', unit: 'un', qtyPerM: 2, round: 'ceil', when: { any: ['manyJoints'] } },

      { id: 'SILICONE_NEUTRO', name: 'Silicone Neutro (acabamento)', unit: 'tubo', qtyPerM: 0.03, round: 'ceil', when: { any: ['manyJoints'] } }
    ]
  },

  // 6) Calha industrial — alto risco/industrial
  CALHA_INDUSTRIAL: {
    name: 'Calha Industrial',
    complexity: 'ALTA',
    unit: 'm',
    basePricePerMeter: 200,       // faixa 140–260
    accessoriesPercent: 0.13,     // 12–15%
    marginPercent: 0.60,
    minimumPrice: 1200,

    // ✅ Rebites reforçados ✅ Parafusos com vedação ⚠️ Suportes estruturais ⚠️ Silicone ✅ PU ✅ Fita butílica
    materialsRules: [
      { id: 'CHAPA_GALV_050', name: 'Chapa Galvanizada 0,50mm', unit: 'm2', qtyPerM: 1, round: 'ceil' },

      { id: 'PU_CINZA', name: 'Silicone PU Cinza', unit: 'tubo', qtyPerM: 0.15, round: 'ceil' },
      { id: 'FITA_BUTILICA', name: 'Fita Butílica', unit: 'rolo', qtyPerM: 0.06, round: 'ceil' },

      { id: 'REBITE_REFORCADO', name: 'Rebites Reforçados', unit: 'un', qtyPerM: 4, round: 'ceil' },
      { id: 'PARAFUSO_VEDACAO', name: 'Parafusos com Vedação', unit: 'un', qtyPerM: 2, round: 'ceil' },

      { id: 'SUPORTE_ESTRUTURAL', name: 'Suportes Estruturais (quando necessário)', unit: 'un', qtyPerM: 0.4, round: 'ceil', when: { any: ['difficultAccess'] } },

      { id: 'SILICONE_NEUTRO', name: 'Silicone Neutro (acabamento)', unit: 'tubo', qtyPerM: 0.03, round: 'ceil', when: { any: ['manyJoints'] } }
    ]
  },

  // 7) Coifas / caixa coletora — por unidade
  COIFA: {
    name: 'Coifas de água (Caixa coletora / Boca de lobo)',
    complexity: 'MEDIA',
    unit: 'un',
    basePricePerMeter: 250,       // aqui usamos "quantity" como unidades
    accessoriesPercent: 0.08,     // 7–10%
    marginPercent: 0.45,
    minimumPrice: 600,

    // ✅ Rebites ⚠️ Parafusos ⚠️ Silicone ✅ PU ⚠️ Fita butílica
    materialsRules: [
      { id: 'COIFA_GALV', name: 'Coifa / Caixa Coletora Galvanizada', unit: 'un', qtyPerUnit: 1, round: 'ceil' },

      { id: 'PU_CINZA', name: 'Silicone PU Cinza', unit: 'tubo', qtyPerUnit: 0.5, round: 'ceil' },
      { id: 'REBITE_4MM', name: 'Rebites Alumínio 4,0mm', unit: 'un', qtyPerUnit: 12, round: 'ceil' },

      { id: 'PARAFUSO', name: 'Parafusos (quando necessário)', unit: 'un', qtyPerUnit: 6, round: 'ceil', when: { any: ['manyJoints'] } },
      { id: 'SILICONE_NEUTRO', name: 'Silicone Neutro (acabamento)', unit: 'tubo', qtyPerUnit: 0.2, round: 'ceil', when: { any: ['manyJoints'] } },

      { id: 'FITA_BUTILICA', name: 'Fita Butílica', unit: 'rolo', qtyPerUnit: 0.1, round: 'ceil', when: { any: ['metalRoof'] } }
    ]
  },

  // 8) Calha moldura — técnico/estético
  CALHA_MOLDURA: {
    name: 'Calha Moldura (Decorativa)',
    complexity: 'MEDIA',
    unit: 'm',
    basePricePerMeter: 145,       // faixa 110–180
    accessoriesPercent: 0.07,     // 6–8%
    marginPercent: 0.45,
    minimumPrice: 600,

    // ✅ Rebites ✅ Parafusos ⚠️ Suportes ✅ Silicone ⚠️ PU ❌ Fita butílica
    materialsRules: [
      { id: 'CHAPA_GALV_043', name: 'Chapa Galvanizada 0,43mm', unit: 'm2', qtyPerM: 1, round: 'ceil' },

      { id: 'SILICONE_NEUTRO', name: 'Silicone Neutro', unit: 'tubo', qtyPerM: 0.06, round: 'ceil' },
      { id: 'PU_CINZA', name: 'Silicone PU Cinza (pontos críticos)', unit: 'tubo', qtyPerM: 0.05, round: 'ceil', when: { any: ['manyJoints'] } },

      { id: 'REBITE_4MM', name: 'Rebites Alumínio 4,0mm', unit: 'un', qtyPerM: 3, round: 'ceil' },
      { id: 'PARAFUSO', name: 'Parafusos (diversos)', unit: 'un', qtyPerM: 2, round: 'ceil' },

      { id: 'SUPORTE_CALHA', name: 'Suportes (quando necessário)', unit: 'un', qtyPerM: 0.4, round: 'ceil', when: { any: ['difficultAccess'] } }
    ]
  },

  // 9) Chapas de fechamento lateral — técnico
  FECHAMENTO_LATERAL: {
    name: 'Chapas de Fechamento Lateral',
    complexity: 'MEDIA',
    unit: 'm',
    basePricePerMeter: 85,        // faixa 60–110
    accessoriesPercent: 0.07,     // 6–9%
    marginPercent: 0.45,
    minimumPrice: 600,

    // ✅ Rebites ✅ Parafusos ⚠️ Silicone ⚠️ PU ⚠️ Fita butílica (telha metálica)
    materialsRules: [
      { id: 'CHAPA_GALV_043', name: 'Chapa Galvanizada 0,43mm', unit: 'm2', qtyPerM: 1, round: 'ceil' },

      { id: 'REBITE_4MM', name: 'Rebites Alumínio 4,0mm', unit: 'un', qtyPerM: 3, round: 'ceil' },
      { id: 'PARAFUSO', name: 'Parafusos (diversos)', unit: 'un', qtyPerM: 2, round: 'ceil' },

      { id: 'SILICONE_NEUTRO', name: 'Silicone Neutro (acabamento)', unit: 'tubo', qtyPerM: 0.03, round: 'ceil', when: { any: ['manyJoints'] } },
      { id: 'PU_CINZA', name: 'Silicone PU Cinza (pontos críticos)', unit: 'tubo', qtyPerM: 0.08, round: 'ceil', when: { any: ['difficultAccess'] } },

      { id: 'FITA_BUTILICA', name: 'Fita Butílica', unit: 'rolo', qtyPerM: 0.04, round: 'ceil', when: { any: ['metalRoof'] } }
    ]
  },

  // 10) Manutenção e limpeza — mão de obra
  LIMPEZA: {
    name: 'Manutenção e Limpeza de Calhas',
    complexity: 'BAIXA',
    unit: 'm',
    basePricePerMeter: 18,        // faixa 12–25
    accessoriesPercent: 0.02,     // 0–3%
    marginPercent: 0.35,
    minimumPrice: 200,

    // ⚠️ Silicone (pequenos reparos) — por padrão não sugere nada pra não “forçar” tubo.
    // Se quiser, você pode passar flags.needRepair=true e ativar este item.
    materialsRules: [
      { id: 'SILICONE_NEUTRO', name: 'Silicone Neutro (pequenos reparos)', unit: 'tubo', qtyPerM: 0.02, round: 'ceil', when: { any: ['needRepair'] } }
    ]
  }
};
