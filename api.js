const BASE_URL = '/api/proxy/tce';

/**
 * Formata data da API (datetime ou date) para YYYY-MM-DD
 */
const formatarDataAPI = (dataStr) => {
    if (!dataStr) return null;
    try {
        return dataStr.split('T')[0];
    } catch (e) {
        return dataStr;
    }
};

const normalizarString = (str) => {
    if (!str) return "";
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
};

/**
 * API de Obras Públicas
 */

const MOCK_OBRAS = [
    {
        id: 1,
        objeto: "Requalificação da Orla de Piedade",
        situacaoObraNome: "Em andamento",
        dataInicio: "2023-03-10",
        dataConclusao: "2024-12-20",
        valorPago: 2500000.00,
        valorMedido: 1800000.00,
        empresaContratada: "Construtora Litoral S.A.",
        latitude: -8.1754,
        longitude: -34.9156,
        detalhes: "Engorda da praia e construção de novo calçadão em Piedade.",
        planilhaOrcamentaria: [
            { item: "Mobilização de Canteiro", unidade: "un", quantitativo: 1, precoUnitario: 50000.00 },
            { item: "Aterro Hidráulico (Engorda)", unidade: "m³", quantitativo: 50000, precoUnitario: 40.00 },
            { item: "Pavimentação em Intertravado", unidade: "m²", quantitativo: 12000, precoUnitario: 85.00 }
        ]
    },
    {
        id: 2,
        objeto: "Canal do Jordão - Macrodrenagem",
        situacaoObraNome: "Paralisada",
        dataInicio: "2022-08-15",
        dataConclusao: "2024-05-10",
        valorPago: 5800000.00,
        valorMedido: 3200000.00,
        empresaContratada: "Saneamento Nordeste Ltda",
        motivoParalisacao: "Decisão Judicial - Embargo Ambiental",
        responsavel: "Secretaria de Infraestrutura de Jaboatão",
        previsaoReinicio: "2024-09-01",
        processoJudicial: "0012345-67.2023.8.17.0001",
        dataDecisaoJudicial: "2023-10-15",
        latitude: -8.1389,
        longitude: -34.9258,
        detalhes: "Obras de saneamento e drenagem para evitar alagamentos no Jordão.",
        planilhaOrcamentaria: [
            { item: "Escavação Mecânica", unidade: "m³", quantitativo: 25000, precoUnitario: 35.00 },
            { item: "Galerias de Concreto", unidade: "m", quantitativo: 1500, precoUnitario: 1200.00 }
        ]
    },
    {
        id: 3,
        objeto: "Pavimentação de Vias em Cavaleiro",
        situacaoObraNome: "Em andamento",
        dataInicio: "2023-11-05",
        dataConclusao: "2024-08-30",
        valorPago: 1200000.00,
        valorMedido: 450000.00,
        empresaContratada: "Pavimentar Eireli",
        latitude: -8.0942,
        longitude: -34.9725,
        detalhes: "Asfaltamento e drenagem de 15 ruas no bairro de Cavaleiro.",
        planilhaOrcamentaria: [
            { item: "Limpeza de Terreno", unidade: "m²", quantitativo: 15000, precoUnitario: 5.00 },
            { item: "Capa Asfáltica (CBUQ)", unidade: "t", quantitativo: 2200, precoUnitario: 450.00 }
        ]
    },
    {
        id: 4,
        objeto: "Reforma do Mercado de Jaboatão Centro",
        situacaoObraNome: "Concluída",
        dataInicio: "2022-02-01",
        dataConclusao: "2023-11-15",
        valorPago: 3450000.00,
        valorMedido: 3450000.00,
        empresaContratada: "Execução Direta (Prefeitura)",
        latitude: -8.1105,
        longitude: -35.0154,
        detalhes: "Modernização das instalações elétricas, hidráulicas e boxes do mercado.",
        planilhaOrcamentaria: [
            { item: "Revisão Elétrica", unidade: "un", quantitativo: 1, precoUnitario: 150000.00 },
            { item: "Pintura Geral", unidade: "m²", quantitativo: 8000, precoUnitario: 25.00 }
        ],
        itensExecutados: [
            { item: "Revisão Elétrica", unidade: "un", quantitativoExecutado: 1, precoPraticado: 148000.00 },
            { item: "Pintura Geral", unidade: "m²", quantitativoExecutado: 8000, precoPraticado: 24.50 }
        ]
    },
    {
        id: 5,
        objeto: "Construção da Policlínica de Prazeres",
        situacaoObraNome: "Em andamento",
        dataInicio: "2024-01-20",
        dataConclusao: "2025-03-15",
        valorPago: 4200000.00,
        valorMedido: 850000.00,
        empresaContratada: "Saúde Construções Ltda",
        latitude: -8.1614,
        longitude: -34.9331,
        detalhes: "Nova unidade de saúde especializada para atender a região de Prazeres.",
        planilhaOrcamentaria: [
            { item: "Fundações Profundas", unidade: "m", quantitativo: 800, precoUnitario: 350.00 },
            { item: "Estrutura de Concreto", unidade: "m³", quantitativo: 1200, precoUnitario: 1100.00 }
        ]
    },
    {
        id: 6,
        objeto: "Drenagem e Pavimentação da Av. Bernardo Vieira de Melo",
        situacaoObraNome: "Em andamento",
        dataInicio: "2023-05-15",
        dataConclusao: "2024-10-30",
        valorPago: 8500000.00,
        valorMedido: 5200000.00,
        empresaContratada: "Infraestrutura Nordeste S.A.",
        latitude: -8.1650,
        longitude: -34.9140,
        detalhes: "Substituição de galerias pluviais e novo asfalto na principal avenida de Piedade.",
        planilhaOrcamentaria: [
            { item: "Remoção de Pavimento", unidade: "m²", quantitativo: 25000, precoUnitario: 15.00 },
            { item: "Drenagem Profunda", unidade: "m", quantitativo: 3000, precoUnitario: 950.00 }
        ]
    },
    {
        id: 7,
        objeto: "Reforma da Escola Municipal de Muribeca",
        situacaoObraNome: "Concluída",
        dataInicio: "2022-06-10",
        dataConclusao: "2023-04-20",
        valorPago: 950000.00,
        valorMedido: 950000.00,
        empresaContratada: "Reformar Construções Ltda",
        latitude: -8.1420,
        longitude: -34.9850,
        detalhes: "Ampliação de salas e reforma da quadra poliesportiva.",
        planilhaOrcamentaria: [
            { item: "Piso Granilite", unidade: "m²", quantitativo: 1200, precoUnitario: 120.00 },
            { item: "Cobertura Metálica", unidade: "m²", quantitativo: 600, precoUnitario: 350.00 }
        ]
    },
    {
        id: 8,
        objeto: "Contenção de Encostas no Monte dos Guararapes",
        situacaoObraNome: "Em andamento",
        dataInicio: "2023-09-01",
        dataConclusao: "2024-12-15",
        valorPago: 3200000.00,
        valorMedido: 1100000.00,
        empresaContratada: "Geotécnica Brasil",
        latitude: -8.1450,
        longitude: -34.9350,
        detalhes: "Muros de arrimo e tela argamassada para proteção de áreas de risco.",
        planilhaOrcamentaria: [
            { item: "Solo Grampeado", unidade: "m²", quantitativo: 4500, precoUnitario: 450.00 },
            { item: "Canaletas de Drenagem", unidade: "m", quantitativo: 1200, precoUnitario: 85.00 }
        ]
    },
    {
        id: 9,
        objeto: "Iluminação em LED - Jaboatão Centro",
        situacaoObraNome: "Concluída",
        dataInicio: "2022-10-05",
        dataConclusao: "2023-08-12",
        valorPago: 1800000.00,
        valorMedido: 1800000.00,
        empresaContratada: "Luz do Sol Energia",
        latitude: -8.1120,
        longitude: -35.0140,
        detalhes: "Substituição de lâmpadas de vapor de sódio por tecnologia LED.",
        planilhaOrcamentaria: [
            { item: "Luminária LED 150W", unidade: "un", quantitativo: 2500, precoUnitario: 650.00 }
        ]
    },
    {
        id: 10,
        objeto: "Construção do Parque da Cidade",
        situacaoObraNome: "Paralisada",
        dataInicio: "2021-12-20",
        dataConclusao: "2023-12-30",
        valorPago: 12500000.00,
        valorMedido: 7800000.00,
        empresaContratada: "Parques e Jardins S.A.",
        motivoParalisacao: "Abandono de canteiro pela empresa",
        responsavel: "Empresa Contratada (Processo de Rescisão)",
        previsaoReinicio: "2024-11-01",
        latitude: -8.1550,
        longitude: -34.9250,
        detalhes: "Área de lazer com pistas de cooper, ciclovia e quadras.",
        planilhaOrcamentaria: [
            { item: "Terraplanagem", unidade: "m³", quantitativo: 45000, precoUnitario: 28.00 },
            { item: "Ciclovia em Concreto", unidade: "m²", quantitativo: 8500, precoUnitario: 140.00 }
        ]
    },
    {
        id: 11,
        objeto: "Saneamento Integrado - Curado II",
        situacaoObraNome: "Em andamento",
        dataInicio: "2024-02-10",
        dataConclusao: "2025-06-20",
        valorPago: 15400000.00,
        valorMedido: 2100000.00,
        empresaContratada: "Águas do Nordeste",
        latitude: -8.0750,
        longitude: -34.9650,
        detalhes: "Rede coletora de esgoto e estação de tratamento local.",
        planilhaOrcamentaria: [
            { item: "Tubulação PEAD 200mm", unidade: "m", quantitativo: 12000, precoUnitario: 320.00 }
        ]
    },
    {
        id: 12,
        objeto: "Reforma da Unidade de Saúde da Família - Barra de Jangada",
        situacaoObraNome: "Em andamento",
        dataInicio: "2024-01-05",
        dataConclusao: "2024-07-15",
        valorPago: 650000.00,
        valorMedido: 320000.00,
        empresaContratada: "MedConstruir Ltda",
        latitude: -8.2050,
        longitude: -34.9180,
        detalhes: "Manutenção predial e adequação de acessibilidade.",
        planilhaOrcamentaria: [
            { item: "Piso Tátil", unidade: "m", quantitativo: 450, precoUnitario: 45.00 }
        ]
    },
    {
        id: 13,
        objeto: "Pavimentação da Estrada da Luz",
        situacaoObraNome: "Concluída",
        dataInicio: "2022-01-15",
        dataConclusao: "2023-02-28",
        valorPago: 4800000.00,
        valorMedido: 4800000.00,
        empresaContratada: "Estradas de Pernambuco",
        latitude: -8.1050,
        longitude: -35.0250,
        detalhes: "Capeamento asfáltico e sinalização horizontal.",
        planilhaOrcamentaria: [
            { item: "Sinalização Termoplástica", unidade: "m²", quantitativo: 1500, precoUnitario: 95.00 }
        ]
    },
    {
        id: 14,
        objeto: "Construção de Creche Municipal em Prazeres",
        situacaoObraNome: "Em andamento",
        dataInicio: "2023-07-20",
        dataConclusao: "2024-09-30",
        valorPago: 2100000.00,
        valorMedido: 1450000.00,
        empresaContratada: "Educar Construções",
        latitude: -8.1620,
        longitude: -34.9350,
        detalhes: "Creche padrão FNDE para 200 crianças.",
        planilhaOrcamentaria: [
            { item: "Alvenaria de Vedação", unidade: "m²", quantitativo: 3500, precoUnitario: 65.00 }
        ]
    },
    {
        id: 15,
        objeto: "Limpeza e Desobstrução de Canais - Operação Inverno",
        situacaoObraNome: "Em andamento",
        dataInicio: "2024-03-01",
        dataConclusao: "2024-06-30",
        valorPago: 3500000.00,
        valorMedido: 1200000.00,
        empresaContratada: "Limpeza Urbana Jaboatão",
        latitude: -8.1350,
        longitude: -34.9450,
        detalhes: "Ações preventivas para o período de chuvas em diversos bairros.",
        planilhaOrcamentaria: [
            { item: "Dragagem Mecânica", unidade: "m³", quantitativo: 60000, precoUnitario: 18.00 }
        ]
    }
];

const MOCK_EXECUCAO = {
    1: [
        { mesAno: "03/2023", valorMedido: 300000, valorPago: 250000 },
        { mesAno: "06/2023", valorMedido: 800000, valorPago: 750000 },
        { mesAno: "12/2023", valorMedido: 700000, valorPago: 800000 }
    ],
    2: [
        { mesAno: "08/2022", valorMedido: 1200000, valorPago: 1000000 },
        { mesAno: "01/2023", valorMedido: 2000000, valorPago: 2200000 }
    ],
    3: [
        { mesAno: "11/2023", valorMedido: 200000, valorPago: 150000 },
        { mesAno: "02/2024", valorMedido: 250000, valorPago: 300000 }
    ],
    5: [
        { mesAno: "01/2024", valorMedido: 400000, valorPago: 350000 },
        { mesAno: "02/2024", valorMedido: 450000, valorPago: 500000 }
    ]
};

export const buscarObras = async (municipio = 'JABOATAO DOS GUARARAPES') => {
    const anosParaTentar = [2024, 2023, 2022, 2021];
    const municipioEncoded = encodeURIComponent(municipio.toUpperCase());
    const munBuscaNorm = normalizarString(municipio);
    
    for (const ano of anosParaTentar) {
        try {
            console.log(`Tentando carregar obras do Exercício ${ano} para ${municipio}...`);
            
            // Adicionar timeout de 30 segundos para a requisição (dados grandes podem demorar)
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000);
            
            try {
                const response = await fetch(`${BASE_URL}/Remessa_Obra?Exercicio=${ano}&Municipio=${municipioEncoded}`, {
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                
                if (!response.ok) {
                    console.warn(`API retornou status ${response.status} para o ano ${ano}`);
                    continue;
                }
                
                const data = await response.json();
                
                // Função recursiva para encontrar o primeiro array com dados
                const encontrarArray = (obj) => {
                    if (Array.isArray(obj) && obj.length > 0) return obj;
                    if (obj && typeof obj === 'object') {
                        for (const key in obj) {
                            const res = encontrarArray(obj[key]);
                            if (res) return res;
                        }
                    }
                    return null;
                };

                const listaObras = encontrarArray(data);
                
                if (listaObras && listaObras.length > 0) {
                    console.log(`Sucesso! ${listaObras.length} obras encontradas no ano ${ano}.`);
                    console.log('Exemplo de campos da primeira obra:', Object.keys(listaObras[0]));
                    console.log('Valores da primeira obra (amostra):', JSON.stringify(listaObras[0]).substring(0, 500));
                    
                    const obrasFiltradas = listaObras.filter(obra => {
                        // 1. Tenta campos específicos conhecidos
                        const camposEspecificos = [
                            obra.municipio, obra.nmMunicipio, obra.Municipio, obra.nomeMunicipio, 
                            obra.nm_municipio, obra.NMMUNICIPIO, obra.NM_MUNICIPIO,
                            obra.municipio_nome, obra.nome_municipio,
                            obra.nm_entidade, obra.nmEntidade, obra.entidade,
                            obra.nm_orgao, obra.nmOrgao,
                            obra.municipio?.nome, obra.municipio?.nmMunicipio,
                            obra.entidade?.municipio?.nome
                        ];

                        for (const campo of camposEspecificos) {
                            if (campo) {
                                const valNorm = normalizarString(String(campo));
                                if (valNorm.includes(munBuscaNorm) || munBuscaNorm.includes(valNorm)) return true;
                            }
                        }
                        
                        // 2. Se não encontrou nos campos específicos, procura em QUALQUER campo que contenha o nome da cidade
                        for (const key in obra) {
                            if (typeof obra[key] === 'string') {
                                const valNorm = normalizarString(obra[key]);
                                if (valNorm.includes(munBuscaNorm)) return true;
                            }
                        }
                        
                        return false; 
                    });

                    if (obrasFiltradas.length === 0) {
                        console.log(`Nenhuma obra de ${municipio} encontrada após filtragem manual no ano ${ano}.`);
                        // Se encontramos dados mas nenhum passou no filtro, retornamos vazio para evitar mock
                        // Isso indica que a API respondeu mas não há obras para esta cidade no ano
                        return [];
                    }

                    console.log(`Filtragem concluída: ${obrasFiltradas.length} obras de ${municipio} encontradas.`);

                    // Ordenar por valor pago (mais caras primeiro)
                    obrasFiltradas.sort((a, b) => {
                        const valA = parseFloat(a.totalPago || a.valorPago || a.vlPago || 0);
                        const valB = parseFloat(b.totalPago || b.valorPago || b.vlPago || 0);
                        return valB - valA;
                    });

                    const resultado = obrasFiltradas.map(obra => {
                        const descricao = obra.objeto || 
                                         obra.dscObra || 
                                         obra.descricao || 
                                         obra.dsObra || 
                                         obra.InformacoesAdicionais || 
                                         obra.objetoObra ||
                                         obra.ds_objeto ||
                                         `Obra ${obra.obraId || obra.id || 'S/N'}`;

                        return {
                            id: obra.obraId || obra.id || Math.random(),
                            objeto: descricao,
                            situacaoObraNome: obra.situacaoObraNome || obra.situacao || obra.dscSituacao || obra.ds_situacao || 'Não informada',
                            dataInicio: formatarDataAPI(obra.dataInicioObra || obra.dataInicio || obra.dtInicio || obra.dt_inicio),
                            dataConclusao: formatarDataAPI(obra.dataConclusaoObra || obra.dataConclusao || obra.dtConclusao || obra.dt_conclusao),
                            valorPago: parseFloat(obra.totalPago || obra.valorPago || obra.vlPago || obra.vl_pago || 0) || 0,
                            valorMedido: parseFloat(obra.totalMedido || obra.valorMedido || obra.vlMedido || obra.vl_medido || 0) || 0,
                            detalhes: obra.InformacoesAdicionais || descricao || '',
                            empresaContratada: obra.empresaContratada || obra.nmRazaoSocial || obra.contratada || obra.nm_contratada || 'Consulte o Detalhe'
                        };
                    });

                    // Se encontramos dados reais, retornamos IMEDIATAMENTE e paramos de tentar outros anos
                    return resultado;
                }
            } catch (fetchError) {
                clearTimeout(timeoutId);
                if (fetchError.name === 'AbortError') {
                    console.error(`Tempo esgotado (timeout) ao buscar obras de ${ano}. A API está lenta.`);
                } else {
                    console.error(`Erro na requisição do ano ${ano}:`, fetchError);
                }
                // Continua para o próximo ano
                continue;
            }
        } catch (error) {
            console.error(`Erro ao tentar ano ${ano}:`, error);
        }
    }

    console.warn('Não foi possível encontrar obras reais em nenhum dos anos tentados. Usando mock.');
    return MOCK_OBRAS;
};

export const buscarObraPorId = async (id) => {
    try {
        const response = await fetch(`${BASE_URL}/Remessa_Obra?obraId=${id}`);
        if (!response.ok) throw new Error('Erro ao buscar detalhe via Proxy');
        
        const data = await response.json();
        
        // Função recursiva para encontrar o primeiro objeto que parece uma obra
        const encontrarObra = (obj) => {
            if (obj && obj.obraId) return obj;
            if (Array.isArray(obj) && obj.length > 0) return encontrarObra(obj[0]);
            if (obj && typeof obj === 'object') {
                for (const key in obj) {
                    const res = encontrarObra(obj[key]);
                    if (res) return res;
                }
            }
            return null;
        };

        const obra = encontrarObra(data);

        if (!obra) {
            console.warn(`Obra ID ${id} não encontrada na API. Tentando mock.`);
            return MOCK_OBRAS.find(o => String(o.id) === String(id));
        }

        const descricao = obra.objeto || 
                         obra.dscObra || 
                         obra.descricao || 
                         obra.dsObra || 
                         obra.InformacoesAdicionais || 
                         obra.objetoObra ||
                         obra.ds_objeto ||
                         `Obra ${obra.obraId}`;

        return {
            id: obra.obraId,
            objeto: descricao,
            situacaoObraNome: obra.situacaoObraNome || obra.situacao || obra.dscSituacao || 'Não informada',
            dataInicio: formatarDataAPI(obra.dataInicioObra || obra.dataInicio || obra.dtInicio),
            dataConclusao: formatarDataAPI(obra.dataConclusaoObra || obra.dataConclusao || obra.dtConclusao),
            valorPago: parseFloat(obra.totalPago || obra.valorPago || obra.vlPago || 0) || 0,
            valorMedido: parseFloat(obra.totalMedido || obra.valorMedido || obra.vlMedido || 0) || 0,
            detalhes: obra.InformacoesAdicionais || descricao,
            empresaContratada: obra.empresaContratada || obra.nmRazaoSocial || obra.contratada || 'Consulte o Detalhe'
        };
    } catch (error) {
        console.error('Erro ao buscar obra por ID:', error);
        return MOCK_OBRAS.find(o => String(o.id) === String(id));
    }
};

export const buscarExecucaoObra = async (id) => {
    try {
        const response = await fetch(`${BASE_URL}/Remessa_ObraExecucao?obraId=${id}`);
        if (!response.ok) throw new Error('Erro ao buscar execução via Proxy');
        
        const data = await response.json();
        
        // Encontrar o array de execução
        const encontrarLista = (obj) => {
            if (Array.isArray(obj)) return obj;
            if (obj && typeof obj === 'object') {
                for (const key in obj) {
                    const res = encontrarLista(obj[key]);
                    if (res) return res;
                }
            }
            return [];
        };

        const lista = encontrarLista(data);

        if (lista.length === 0) {
            console.warn(`Nenhuma execução encontrada para obra ${id}. Tentando mock.`);
            return MOCK_EXECUCAO[id] || [];
        }

        return lista.map(exec => ({
            mesAno: exec.mesAnoExecucao ? new Date(exec.mesAnoExecucao).toLocaleDateString('pt-BR', {month: '2-digit', year: 'numeric'}) : 
                   (exec.mesExecucao && exec.anoExecucao ? `${String(exec.mesExecucao).padStart(2, '0')}/${exec.anoExecucao}` : '---'),
            valorMedido: parseFloat(exec.valorMedido || exec.vlMedido || 0) || 0,
            valorPago: parseFloat(exec.valorPago || exec.vlPago || 0) || 0
        }));
    } catch (error) {
        console.error('Erro ao buscar execução:', error);
        return MOCK_EXECUCAO[id] || [];
    }
};

export const buscarGeometriaObra = async (id) => {
    try {
        const response = await fetch(`${BASE_URL}/Remessa_ObraGeometria?obraId=${id}`);
        if (!response.ok) throw new Error('Erro ao buscar geometria via Proxy');
        
        const data = await response.json();
        const geo = Array.isArray(data) ? data[0] : (data.lista ? data.lista[0] : data);

        if (geo && geo.Latitude && geo.Longitude) {
            return { lat: parseFloat(geo.Latitude), lng: parseFloat(geo.Longitude) };
        }
        
        const obraMock = MOCK_OBRAS.find(o => o.id === parseInt(id));
        return obraMock ? { lat: obraMock.latitude, lng: obraMock.longitude } : null;
    } catch (error) {
        const obraMock = MOCK_OBRAS.find(o => o.id === parseInt(id));
        return obraMock ? { lat: obraMock.latitude, lng: obraMock.longitude } : null;
    }
};
