import { Alert, Platform, Linking } from 'react-native';
import { OrdemServico } from '../types/ordem.types';
import RNFS from 'react-native-fs';

const formatarMoeda = (valor: number) =>
  (Number(valor) || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

const formatarData = (data: string) => {
  try {
    const [ano, mes, dia] = data.split('-');
    if (ano && mes && dia) return `${dia}/${mes}/${ano}`;
    return data;
  } catch {
    return data;
  }
};

/**
 * Gera o HTML da OS/orçamento em tamanho A4.
 * Edite este template para ajustar o layout da impressão.
 */
export function gerarHtmlOrdemA4(ordem: OrdemServico): string {
  const numero = ordem.numero?.toString().padStart(4, '0') ?? '----';
  const tipoLabel =
    ordem.tipo === 'orcamento' ? 'ORÇAMENTO' : 'ORDEM DE SERVIÇO';
  const statusLabel =
    ordem.status === 'finalizado' ? 'Finalizado' : 'Aberto';

  const linhasServicos = (ordem.servicos || [])
    .filter((s) => s.descricao?.trim())
    .map(
      (s) => `
      <tr>
        <td>${s.descricao}</td>
        <td class="valor">${formatarMoeda(s.valor)}</td>
      </tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>${tipoLabel} #${numero}</title>
  <style>
    /* ===== LAYOUT A4 — ajuste fino aqui ===== */
    @page {
      size: A4;
      margin: 12mm;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 12px;
      color: #222;
      background: #fff;
      width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      padding: 12mm;
    }

    .cabecalho {
      border-bottom: 3px solid #8B0000;
      padding-bottom: 10px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .cabecalho h1 {
      font-size: 18px;
      color: #8B0000;
      letter-spacing: 0.5px;
    }

    .cabecalho .meta {
      text-align: right;
      font-size: 12px;
    }

    .cabecalho .meta strong {
      font-size: 14px;
    }

    .secao {
      margin-bottom: 14px;
    }

    .secao h2 {
      font-size: 11px;
      text-transform: uppercase;
      color: #8B0000;
      border-bottom: 1px solid #ddd;
      padding-bottom: 4px;
      margin-bottom: 8px;
    }

    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 16px;
    }

    .campo label {
      display: block;
      font-size: 10px;
      color: #666;
    }

    .campo span {
      font-size: 12px;
      font-weight: 600;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 4px;
    }

    th, td {
      border: 1px solid #ccc;
      padding: 6px 8px;
      text-align: left;
    }

    th {
      background: #f5f5f5;
      font-size: 11px;
      color: #444;
    }

    td.valor, th.valor {
      text-align: right;
      white-space: nowrap;
      width: 120px;
    }

    .totais {
      margin-top: 12px;
      width: 280px;
      margin-left: auto;
    }

    .totais .linha {
      display: flex;
      justify-content: space-between;
      padding: 3px 0;
      font-size: 12px;
    }

    .totais .total {
      border-top: 2px solid #8B0000;
      margin-top: 6px;
      padding-top: 6px;
      font-size: 14px;
      font-weight: bold;
      color: #8B0000;
    }

    .obs {
      margin-top: 16px;
      padding: 8px;
      border: 1px dashed #ccc;
      min-height: 48px;
      white-space: pre-wrap;
    }

    .assinaturas {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-top: 40px;
    }

    .assinatura {
      text-align: center;
      border-top: 1px solid #333;
      padding-top: 6px;
      font-size: 11px;
      color: #555;
    }

    .rodape {
      margin-top: 24px;
      text-align: center;
      font-size: 10px;
      color: #888;
    }

    /* Na tela, o conteúdo escala; na impressão usa A4 real */
    @media screen {
      body {
        transform-origin: top center;
        box-shadow: 0 0 8px rgba(0,0,0,0.15);
      }
    }

    @media print {
      body {
        width: auto;
        min-height: auto;
        margin: 0;
        padding: 0;
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="cabecalho">
    <div>
      <h1>Oficina Mecânica</h1>
      <div style="font-size:11px;color:#666;">${tipoLabel}</div>
    </div>
    <div class="meta">
      <div><strong>#${numero}</strong></div>
      <div>Data: ${formatarData(ordem.data)}</div>
      <div>Status: ${statusLabel}</div>
    </div>
  </div>

  <div class="secao">
    <h2>Cliente</h2>
    <div class="grid-2">
      <div class="campo">
        <label>Nome</label>
        <span>${ordem.cliente_nome || '—'}</span>
      </div>
      <div class="campo">
        <label>Telefone</label>
        <span>${ordem.cliente_telefone || '—'}</span>
      </div>
      <div class="campo" style="grid-column: 1 / -1;">
        <label>Endereço</label>
        <span>
          ${[ordem.cliente_endereco, ordem.cliente_numero, ordem.cliente_bairro]
            .filter(Boolean)
            .join(', ') || '—'}
        </span>
      </div>
    </div>
  </div>

  <div class="secao">
    <h2>Veículo</h2>
    <div class="grid-2">
      <div class="campo">
        <label>Marca / Modelo</label>
        <span>${[ordem.veiculo_marca, ordem.veiculo_modelo].filter(Boolean).join(' ') || '—'}</span>
      </div>
      <div class="campo">
        <label>Placa</label>
        <span>${ordem.veiculo_placa || '—'}</span>
      </div>
      <div class="campo">
        <label>Cor / Ano</label>
        <span>${[ordem.veiculo_cor, ordem.veiculo_ano].filter(Boolean).join(' / ') || '—'}</span>
      </div>
      <div class="campo">
        <label>KM</label>
        <span>${ordem.veiculo_km || '—'}</span>
      </div>
    </div>
  </div>

  <div class="secao">
    <h2>Serviços</h2>
    <table>
      <thead>
        <tr>
          <th>Descrição</th>
          <th class="valor">Valor</th>
        </tr>
      </thead>
      <tbody>
        ${linhasServicos || '<tr><td colspan="2">Nenhum serviço informado</td></tr>'}
      </tbody>
    </table>

    <div class="totais">
      <div class="linha">
        <span>Serviços de terceiros</span>
        <span>${formatarMoeda(ordem.valor_terceiros)}</span>
      </div>
      <div class="linha">
        <span>Material usado</span>
        <span>${formatarMoeda(ordem.valor_material)}</span>
      </div>
      <div class="linha">
        <span>Mão de obra</span>
        <span>${formatarMoeda(ordem.valor_mao_obra)}</span>
      </div>
      <div class="linha total">
        <span>TOTAL</span>
        <span>${formatarMoeda(ordem.valor_total)}</span>
      </div>
    </div>
  </div>

  ${
    ordem.observacoes?.trim()
      ? `<div class="secao">
           <h2>Observações</h2>
           <div class="obs">${ordem.observacoes}</div>
         </div>`
      : ''
  }

  <div class="assinaturas">
    <div class="assinatura">Cliente</div>
    <div class="assinatura">Responsável técnico</div>
  </div>

  <div class="rodape">
    Documento gerado pelo Gerenciador de Oficina
  </div>

  <script>
    window.onload = function () {
        setTimeout(function () { window.print(); }, 400);
    };
    </script>
</body>
</html>`;
}

/**
 * Monta o objeto da ordem a partir do estado atual do formulário
 * (para imprimir sem precisar salvar de novo).
 */
export function montarOrdemParaImpressao(params: {
  ordemId?: string;
  numero?: number;
  tipo: OrdemServico['tipo'];
  status: OrdemServico['status'];
  data: string;
  clienteNome: string;
  clienteEndereco: string;
  clienteNumero: string;
  clienteBairro: string;
  clienteTelefone: string;
  veiculoModelo: string;
  veiculoMarca: string;
  veiculoCor: string;
  veiculoAno: string;
  veiculoPlaca: string;
  veiculoKm: string;
  servicos: OrdemServico['servicos'];
  valorTerceiros: string | number;
  valorMaterial: string | number;
  valorMaoObra: string | number;
  valorTotal: number;
  observacoes: string;
}): OrdemServico {
  return {
    id: params.ordemId,
    numero: params.numero,
    tipo: params.tipo,
    status: params.status,
    data: params.data,
    cliente_nome: params.clienteNome,
    cliente_endereco: params.clienteEndereco,
    cliente_numero: params.clienteNumero,
    cliente_bairro: params.clienteBairro,
    cliente_telefone: params.clienteTelefone,
    veiculo_modelo: params.veiculoModelo,
    veiculo_marca: params.veiculoMarca,
    veiculo_cor: params.veiculoCor,
    veiculo_ano: params.veiculoAno,
    veiculo_placa: params.veiculoPlaca,
    veiculo_km: params.veiculoKm,
    servicos: params.servicos,
    valor_terceiros: Number(params.valorTerceiros) || 0,
    valor_material: Number(params.valorMaterial) || 0,
    valor_mao_obra: Number(params.valorMaoObra) || 0,
    valor_total: params.valorTotal,
    observacoes: params.observacoes,
  };
}

/**
 * Abre o HTML no navegador padrão para imprimir em A4.
 * No Windows (RN Windows) isso costuma ser o fluxo mais estável
 * sem dependências nativas extras.
 */
export async function imprimirOrdem(ordem: OrdemServico): Promise<void> {
  const html = gerarHtmlOrdemA4(ordem);

  try {
    const nomeArquivo = `ordem-${ordem.numero ?? 'temp'}-${Date.now()}.html`;
    const caminho = `${RNFS.TemporaryDirectoryPath}/${nomeArquivo}`;

    // Garante barra correta no Windows
    const caminhoNormalizado = caminho.replace(/\\/g, '/');

    await RNFS.writeFile(caminhoNormalizado, html, 'utf8');

    // file:///C:/Users/.../Temp/ordem-xxx.html
    let urlArquivo = caminhoNormalizado;
    if (!urlArquivo.startsWith('/')) {
      urlArquivo = '/' + urlArquivo;
    }
    if (!urlArquivo.startsWith('file://')) {
      urlArquivo = 'file://' + urlArquivo;
    }

    // 1) Tenta abrir direto (navegador padrão)
    try {
      await Linking.openURL(urlArquivo);
      return;
    } catch (e1) {
      console.warn('Linking file:// falhou, tentando Edge:', e1);
    }

    // 2) Fallback: forçar Microsoft Edge (Windows)
    if (Platform.OS === 'windows') {
      try {
        await Linking.openURL(`microsoft-edge:${urlArquivo}`);
        return;
      } catch (e2) {
        console.warn('Edge protocol falhou:', e2);
      }
    }

    Alert.alert(
      'Impressão',
      `Arquivo gerado em:\n${caminhoNormalizado}\n\nAbra este arquivo no navegador e use Ctrl+P para imprimir.`,
    );
    } catch (error) {
        console.error('Erro ao imprimir:', error);
        Alert.alert(
        'Erro',
        'Não foi possível gerar o arquivo de impressão. Verifique se o react-native-fs está instalado.',
        );
    }
}