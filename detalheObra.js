import { buscarObraPorId, buscarExecucaoObra, buscarGeometriaObra } from './api.js';

const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
};

const formatarData = (dataStr) => {
    if (!dataStr) return '---';
    const [ano, mes, dia] = dataStr.split('-');
    return `${dia}/${mes}/${ano}`;
};

const obterIdDaUrl = () => {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
};

const renderizarDetalhes = (obra) => {
    if (!obra) return;

    document.getElementById('objeto-obra').textContent = obra.objeto;
    document.getElementById('valor-total-pago').textContent = formatarMoeda(obra.valorPago);
    document.getElementById('data-inicio').textContent = formatarData(obra.dataInicio);
    document.getElementById('data-conclusao').textContent = formatarData(obra.dataConclusao);
    document.getElementById('valor-medido').textContent = formatarMoeda(obra.valorMedido);
    document.getElementById('empresa-contratada').textContent = obra.empresaContratada || 'Não informada';

    const badge = document.getElementById('situacao-badge');
    badge.textContent = obra.situacaoObraNome;
    badge.className = `px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
        obra.situacaoObraNome === 'Paralisada' ? 'bg-red-100 text-red-600' : 
        obra.situacaoObraNome === 'Concluída' ? 'bg-emerald-100 text-emerald-600' : 
        'bg-blue-100 text-blue-600'
    }`;

    // Progresso
    const progresso = obra.valorPago > 0 ? (obra.valorMedido / obra.valorPago) * 100 : 0;
    const progressoFormatado = Math.min(Math.round(progresso), 100);
    document.getElementById('progresso-texto').textContent = `${progressoFormatado}%`;
    document.getElementById('progresso-barra').style.width = `${progressoFormatado}%`;

    // Detalhes de Paralisação
    if (obra.situacaoObraNome === 'Paralisada') {
        document.getElementById('secao-paralisacao').classList.remove('hidden');
        document.getElementById('paralisa-motivo').textContent = obra.motivoParalisacao || 'Não informado';
        document.getElementById('paralisa-responsavel').textContent = obra.responsavel || 'Não informado';
        document.getElementById('paralisa-reinicio').textContent = formatarData(obra.previsaoReinicio);
        
        if (obra.processoJudicial) {
            document.getElementById('container-judicial').classList.remove('hidden');
            document.getElementById('paralisa-judicial').textContent = obra.processoJudicial;
            document.getElementById('paralisa-data-judicial').textContent = `Decisão: ${formatarData(obra.dataDecisaoJudicial)}`;
        }
    }

    // Planilha Orçamentária
    const tbodyPlanilha = document.getElementById('lista-planilha');
    if (obra.planilhaOrcamentaria && obra.planilhaOrcamentaria.length > 0) {
        tbodyPlanilha.innerHTML = obra.planilhaOrcamentaria.map(item => `
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="px-6 py-4 text-sm text-slate-700 font-medium">${item.item}</td>
                <td class="px-6 py-4 text-sm text-slate-500">${item.unidade}</td>
                <td class="px-6 py-4 text-sm text-slate-600 text-right">${item.quantitativo.toLocaleString('pt-BR')}</td>
                <td class="px-6 py-4 text-sm text-slate-600 text-right">${formatarMoeda(item.precoUnitario)}</td>
                <td class="px-6 py-4 text-sm text-slate-800 font-bold text-right">${formatarMoeda(item.quantitativo * item.precoUnitario)}</td>
            </tr>
        `).join('');
    } else {
        tbodyPlanilha.innerHTML = '<tr><td colspan="5" class="px-6 py-8 text-center text-slate-400 italic">Planilha não disponível.</td></tr>';
    }

    // Itens Executados
    const secaoExecutados = document.getElementById('secao-executados');
    const tbodyExecutados = document.getElementById('lista-executados');
    if (obra.itensExecutados && obra.itensExecutados.length > 0) {
        secaoExecutados.classList.remove('hidden');
        tbodyExecutados.innerHTML = obra.itensExecutados.map(item => `
            <tr class="hover:bg-emerald-50/30 transition-colors">
                <td class="px-6 py-4 text-sm text-slate-700 font-medium">${item.item}</td>
                <td class="px-6 py-4 text-sm text-slate-500">${item.unidade}</td>
                <td class="px-6 py-4 text-sm text-slate-600 text-right">${item.quantitativoExecutado.toLocaleString('pt-BR')}</td>
                <td class="px-6 py-4 text-sm text-slate-600 text-right">${formatarMoeda(item.precoPraticado)}</td>
                <td class="px-6 py-4 text-sm text-emerald-700 font-bold text-right">${formatarMoeda(item.quantitativoExecutado * item.precoPraticado)}</td>
            </tr>
        `).join('');
    }
};

const renderizarExecucao = (execucoes) => {
    const tbody = document.getElementById('lista-execucao');
    const mensagemVazio = document.getElementById('mensagem-execucao-vazio');

    if (!execucoes || execucoes.length === 0) {
        tbody.innerHTML = '';
        mensagemVazio.classList.remove('hidden');
        return;
    }

    mensagemVazio.classList.add('hidden');
    tbody.innerHTML = execucoes.map(item => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="px-6 py-4 text-sm font-medium text-slate-700">${item.mesAno}</td>
            <td class="px-6 py-4 text-sm text-slate-600">${formatarMoeda(item.valorMedido)}</td>
            <td class="px-6 py-4 text-sm text-slate-600">${formatarMoeda(item.valorPago)}</td>
        </tr>
    `).join('');
};

const inicializarMapa = (geometria, objeto) => {
    const mapContainer = document.getElementById('map');
    const mapError = document.getElementById('map-error');

    if (!geometria) {
        mapContainer.classList.add('hidden');
        mapError.classList.remove('hidden');
        return;
    }

    mapError.classList.add('hidden');
    mapContainer.classList.remove('hidden');

    const map = L.map('map').setView([geometria.lat, geometria.lng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    L.marker([geometria.lat, geometria.lng])
        .addTo(map)
        .bindPopup(`<b>${objeto}</b>`)
        .openPopup();
};

const inicializar = async () => {
    const id = obterIdDaUrl();
    if (!id) {
        window.location.href = 'index.html';
        return;
    }

    // Atualizar Nav com cidade salva
    const municipioNomeExibicao = localStorage.getItem('municipio_nome_exibicao') || 'Jaboatão dos Guararapes';
    document.getElementById('nav-cidade-nome').textContent = municipioNomeExibicao.split(' ')[0];
    document.getElementById('nav-municipio-detalhe').textContent = municipioNomeExibicao;

    try {
        const [obra, execucoes, geometria] = await Promise.all([
            buscarObraPorId(id),
            buscarExecucaoObra(id),
            buscarGeometriaObra(id)
        ]);

        if (!obra) {
            alert('Obra não encontrada!');
            window.location.href = 'index.html';
            return;
        }

        renderizarDetalhes(obra);
        renderizarExecucao(execucoes);
        inicializarMapa(geometria, obra.objeto);

    } catch (error) {
        console.error('Erro ao carregar detalhes da obra:', error);
        alert('Erro ao carregar dados da obra.');
    }
};

document.addEventListener('DOMContentLoaded', inicializar);
