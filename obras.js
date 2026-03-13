import { buscarObras } from './api.js';

const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
};

const formatarData = (dataStr) => {
    if (!dataStr) return '---';
    const [ano, mes, dia] = dataStr.split('-');
    return `${dia}/${mes}/${ano}`;
};

let todasAsObras = [];
let carregando = false;

const renderizarTabelaObras = (obras) => {
    const tbody = document.getElementById('lista-obras');
    const mensagemVazio = document.getElementById('mensagem-vazio');
    
    if (!tbody) return;
    
    if (!obras || obras.length === 0) {
        tbody.innerHTML = '';
        if (mensagemVazio) mensagemVazio.classList.remove('hidden');
        return;
    }

    if (mensagemVazio) mensagemVazio.classList.add('hidden');
    
    // Limitar a 100 obras para evitar travamento do navegador
    const obrasExibidas = obras.slice(0, 100);
    
    tbody.innerHTML = obrasExibidas.map(obra => {
        const progresso = obra.valorPago > 0 ? (obra.valorMedido / obra.valorPago) * 100 : 0;
        const progressoFormatado = Math.min(Math.round(progresso), 100);

        return `
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="px-6 py-4">
                    <div class="font-medium text-slate-800">${obra.objeto}</div>
                    <div class="text-xs text-slate-500 font-semibold">${obra.empresaContratada || 'Não informada'}</div>
                    <div class="text-xs text-slate-400 truncate max-w-xs mt-1">${obra.detalhes || ''}</div>
                </td>
                <td class="px-6 py-4">
                    <span class="px-2 py-1 rounded-md text-xs font-bold uppercase ${
                        obra.situacaoObraNome === 'Paralisada' ? 'bg-red-100 text-red-600' : 
                        obra.situacaoObraNome === 'Concluída' ? 'bg-emerald-100 text-emerald-600' : 
                        'bg-blue-100 text-blue-600'
                    }">
                        ${obra.situacaoObraNome}
                    </span>
                </td>
                <td class="px-6 py-4 text-sm text-slate-600">${formatarData(obra.dataInicio)}</td>
                <td class="px-6 py-4 text-sm text-slate-600">${formatarData(obra.dataConclusao)}</td>
                <td class="px-6 py-4 text-sm font-semibold text-slate-700">${formatarMoeda(obra.valorPago)}</td>
                <td class="px-6 py-4">
                    <div class="flex items-center gap-2">
                        <div class="progress-bar-container h-2 w-20">
                            <div class="progress-bar-fill bg-amber-500" style="width: ${progressoFormatado}%"></div>
                        </div>
                        <span class="text-xs font-bold text-slate-500">${progressoFormatado}%</span>
                    </div>
                </td>
                <td class="px-6 py-4 text-center">
                    <a href="obra.html?id=${obra.id}" class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 text-slate-600 hover:bg-amber-500 hover:text-white transition-all shadow-sm">
                        <i class="fas fa-eye"></i>
                    </a>
                </td>
            </tr>
        `;
    }).join('');
};

const renderizarObrasParalisadas = (obras) => {
    const tbody = document.getElementById('lista-paralisadas');
    const mensagemVazio = document.getElementById('mensagem-paralisadas-vazio');
    const paralisadas = obras.filter(o => o.situacaoObraNome === 'Paralisada');

    if (paralisadas.length === 0) {
        tbody.innerHTML = '';
        mensagemVazio.classList.remove('hidden');
        return;
    }

    mensagemVazio.classList.add('hidden');
    tbody.innerHTML = paralisadas.map(obra => `
        <tr class="hover:bg-red-50/30 transition-colors">
            <td class="px-6 py-4 font-medium text-slate-800">${obra.objeto}</td>
            <td class="px-6 py-4 text-sm text-red-600 font-medium">${obra.motivoParalisacao || 'Não informado'}</td>
            <td class="px-6 py-4 text-sm text-slate-600">${obra.responsavel || 'Não informado'}</td>
            <td class="px-6 py-4 text-sm text-slate-600">${formatarData(obra.previsaoReinicio)}</td>
        </tr>
    `).join('');
};

const filtrarObras = () => {
    const filtroAno = document.getElementById('filtro-ano');
    if (!filtroAno) return;
    
    const anoSelecionado = filtroAno.value;
    
    if (anoSelecionado === 'todos') {
        renderizarTabelaObras(todasAsObras);
    } else {
        const obrasFiltradas = todasAsObras.filter(obra => {
            return obra.dataInicio && obra.dataInicio.startsWith(anoSelecionado);
        });
        renderizarTabelaObras(obrasFiltradas);
    }
};

const inicializar = async () => {
    if (carregando) return;
    carregando = true;
    
    const tbody = document.getElementById('lista-obras');
    
    try {
        // Recuperar cidade salva ou usar padrão
        const municipioSalvo = localStorage.getItem('municipio_selecionado');
        const selectMunicipio = document.getElementById('filtro-municipio');
        
        if (selectMunicipio) {
            if (municipioSalvo) {
                selectMunicipio.value = municipioSalvo;
            }
            // Garantir que o evento onchange esteja configurado
            selectMunicipio.onchange = () => {
                carregando = false; // Destrava para permitir nova carga
                carregarDados();
            };
        }

        const carregarDados = async () => {
            // Se já estiver carregando por outra chamada, ignora
            if (carregando && todasAsObras.length > 0) return;
            carregando = true;

            try {
                const selectMunicipio = document.getElementById('filtro-municipio');
                if (!selectMunicipio) {
                    carregando = false;
                    return;
                }

                const municipio = selectMunicipio.value;
                const municipioNomeExibicao = selectMunicipio.options[selectMunicipio.selectedIndex]?.text || municipio;
                
                localStorage.setItem('municipio_selecionado', municipio);
                localStorage.setItem('municipio_nome_exibicao', municipioNomeExibicao);
                
                const navCidade = document.getElementById('nav-cidade-nome');
                const navDetalhe = document.getElementById('nav-municipio-detalhe');
                if (navCidade) navCidade.textContent = municipioNomeExibicao.split(' ')[0];
                if (navDetalhe) navDetalhe.textContent = municipioNomeExibicao;

                const listaObrasElem = document.getElementById('lista-obras');
                if (listaObrasElem) {
                    listaObrasElem.innerHTML = `
                        <tr>
                            <td colspan="7" class="px-6 py-10 text-center text-slate-400 italic">
                                <i class="fas fa-spinner fa-spin mr-2"></i> Carregando obras de ${municipioNomeExibicao}...
                            </td>
                        </tr>
                    `;
                }

                todasAsObras = await buscarObras(municipio);
                filtrarObras();
                renderizarObrasParalisadas(todasAsObras);
            } catch (err) {
                console.error('Erro interno ao carregar dados:', err);
            } finally {
                carregando = false;
            }
        };

        // Carregamento inicial
        await carregarDados();
        
        const filtroAno = document.getElementById('filtro-ano');
        if (filtroAno) {
            filtroAno.onchange = filtrarObras;
        }
    } catch (error) {
        console.error('Erro fatal na inicialização:', error);
        carregando = false;
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="px-6 py-10 text-center text-red-500 font-medium">
                        Erro ao carregar dados. Por favor, recarregue a página.
                    </td>
                </tr>
            `;
        }
    }
};

// Pageshow lida com o botão "Voltar" de forma mais eficiente
window.addEventListener('pageshow', (event) => {
    // Se a página foi restaurada do cache, resetamos o estado de carregamento
    if (event.persisted) {
        carregando = false;
    }
    // Se já estiver carregando (ex: DOMContentLoaded disparou primeiro), não faz nada
    if (!carregando) {
        inicializar();
    }
});

// DOMContentLoaded para o primeiro carregamento
document.addEventListener('DOMContentLoaded', () => {
    if (!carregando) {
        inicializar();
    }
});
