import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch';
import iconv from 'iconv-lite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL_TCE_HTTPS = 'https://sistemas.tce.pe.gov.br/DadosAbertos';
const BASE_URL_TCE_HTTP = 'http://sistemas.tce.pe.gov.br/DadosAbertos';

async function startServer() {
    const app = express();
    const PORT = 3000;

    // Habilitar CORS para todas as rotas
    app.use(cors());
    app.use(express.json());

    // Rota de teste do Proxy
    app.get('/api/proxy/health', (req, res) => {
        res.json({ status: 'ok', message: 'Proxy server is running' });
    });

    // Proxy para API do TCE-PE
    app.get('/api/proxy/tce/:endpoint', async (req, res) => {
        const { endpoint } = req.params;
        const queryParams = new URLSearchParams(req.query as any).toString();
        
        const tryFetch = async (baseUrl: string) => {
            const targetUrl = `${baseUrl}/${endpoint}!json${queryParams ? '?' + queryParams : ''}`;
            console.log(`[Proxy] Tentando: ${targetUrl}`);
            
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 30000);

            try {
                const response = await fetch(targetUrl, {
                    headers: {
                        'Accept': 'application/json, text/plain, */*',
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                        'Origin': 'https://sistemas.tce.pe.gov.br',
                        'Referer': 'https://sistemas.tce.pe.gov.br/DadosAbertos/'
                    },
                    signal: controller.signal as any
                });
                
                clearTimeout(timeout);
                return response;
            } catch (error) {
                clearTimeout(timeout);
                throw error;
            }
        };

        try {
            let response;
            try {
                response = await tryFetch(BASE_URL_TCE_HTTPS);
            } catch (e) {
                console.warn(`[Proxy] HTTPS falhou (${e.message}), tentando HTTP...`);
                try {
                    response = await tryFetch(BASE_URL_TCE_HTTP);
                } catch (e2) {
                    console.error(`[Proxy] Ambos falharam. Erro final: ${e2.message}`);
                    return res.status(504).json({ error: 'Erro de conexão com o TCE-PE', message: e2.message });
                }
            }
            
            console.log(`[Proxy] Resposta da API TCE: ${response.status} ${response.statusText}`);
            
            const arrayBuffer = await response.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            
            // Tenta detectar se a resposta está em ISO-8859-1 (comum em APIs do governo BR)
            // Se houver caracteres estranhos ou se o header indicar, decodificamos
            const contentType = response.headers.get('content-type') || '';
            let textData;
            
            if (contentType.toLowerCase().includes('iso-8859-1') || contentType.toLowerCase().includes('latin1')) {
                textData = iconv.decode(buffer, 'iso-8859-1');
            } else {
                // Tenta UTF-8 primeiro, se falhar ou parecer errado, tenta ISO
                textData = iconv.decode(buffer, 'utf-8');
                // Heurística simples: se contiver o caractere de substituição do unicode, tenta ISO
                if (textData.includes('\ufffd')) {
                    textData = iconv.decode(buffer, 'iso-8859-1');
                }
            }

            res.header('Content-Type', 'application/json; charset=utf-8');
            
            if (!response.ok) {
                console.error(`[Proxy] Erro da API TCE (${response.status}): ${textData.substring(0, 200)}`);
                return res.status(response.status).json({ 
                    error: 'Erro na API do TCE-PE', 
                    status: response.status,
                    details: textData.substring(0, 200)
                });
            }
            
            try {
                const jsonData = JSON.parse(textData);
                res.json(jsonData);
            } catch (e) {
                console.warn('[Proxy] Resposta não é JSON válido, enviando como texto');
                res.send(textData);
            }
        } catch (error) {
            console.error('[Proxy] Erro inesperado:', error.message);
            res.status(500).json({ error: 'Erro interno no proxy', message: error.message });
        }
    });

    // Configuração do Vite
    if (process.env.NODE_ENV !== 'production') {
        const vite = await createViteServer({
            server: { middlewareMode: true },
            appType: 'spa',
        });
        app.use(vite.middlewares);
    } else {
        const distPath = path.join(process.cwd(), 'dist');
        app.use(express.static(distPath));
        app.get('*', (req, res) => {
            res.sendFile(path.join(distPath, 'index.html'));
        });
    }

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
}

startServer();
