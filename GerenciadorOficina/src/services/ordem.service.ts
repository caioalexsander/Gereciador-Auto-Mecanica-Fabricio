import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase';
import { OrdemServico, OrdemServicoInsert, TipoOrdem, StatusOrdem } from '../types/ordem.types';

export type FiltrosListagem = {
  tipo?: TipoOrdem;
  status?: StatusOrdem;
};

export const ordemService = {
  async listar(filtros?: FiltrosListagem): Promise<OrdemServico[]> {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (!session?.access_token) {
      throw new Error('Sessão não encontrada. Faça login novamente.');
    }

    // Margem de 5 min: quebra cache e não exclui OS recém-criada
    const agoraComMargem = new Date(Date.now() + 5 * 60 * 1000);
    const agora = encodeURIComponent(agoraComMargem.toISOString());

    let url =
      `${SUPABASE_URL}/rest/v1/ordens_servico` +
      `?select=*` +
      `&order=created_at.desc` +
      `&created_at=lte.${agora}`;

    if (filtros?.tipo) {
      url += `&tipo=eq.${filtros.tipo}`;
    }
    if (filtros?.status) {
      url += `&status=eq.${filtros.status}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${session.access_token}`,
        Accept: 'application/json',
        'Cache-Control': 'no-cache, no-store, max-age=0',
        Pragma: 'no-cache',
      },
    });

    if (!response.ok) {
      const texto = await response.text();
      console.error('Erro HTTP ao listar ordens:', response.status, texto);
      throw new Error(`Falha ao listar ordens (${response.status})`);
    }

    const data = (await response.json()) as OrdemServico[];
    console.log('REGISTROS RECEBIDOS (listar):', data?.length, filtros ?? {});
    return data || [];
  },

  async buscarPorId(id: string): Promise<OrdemServico | null> {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (!session?.access_token) {
      throw new Error('Sessão não encontrada. Faça login novamente.');
    }

    // anti-cache (mesmo motivo do listar)
    const agoraComMargem = new Date(Date.now() + 5 * 60 * 1000);
    const agora = encodeURIComponent(agoraComMargem.toISOString());

    const url =
      `${SUPABASE_URL}/rest/v1/ordens_servico` +
      `?select=*` +
      `&id=eq.${encodeURIComponent(id)}` +
      `&created_at=lte.${agora}` +
      `&limit=1`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${session.access_token}`,
        Accept: 'application/json',
        'Cache-Control': 'no-cache, no-store, max-age=0',
        Pragma: 'no-cache',
      },
    });

    if (!response.ok) {
      const texto = await response.text();
      console.error('Erro HTTP ao buscar ordem:', response.status, texto);
      throw new Error(`Falha ao buscar ordem (${response.status})`);
    }

    const data = (await response.json()) as OrdemServico[];
    return data?.[0] ?? null;
  },

  async criar(ordem: OrdemServicoInsert): Promise<OrdemServico> {
  console.log('===== DIAGNÓSTICO ORDEM DE SERVIÇO =====');

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  const session = sessionData.session;

  console.log('Sessão existente:', !!session);
  console.log('ID do usuário:', session?.user?.id ?? 'SEM USUÁRIO');
  console.log('Erro da sessão:', sessionError?.message ?? 'Nenhum');

  if (!session) {
    throw new Error('Não existe sessão autenticada no Supabase.');
  }

  // Número inicial a partir do maior que o usuário consegue ver
  const { data: ultima, error: buscaError } = await supabase
    .from('ordens_servico')
    .select('numero')
    .not('numero', 'is', null)
    .order('numero', { ascending: false })
    .limit(1)
    .maybeSingle();

  console.log('Última ordem visível:', ultima);
  console.log('Erro ao buscar última ordem:', buscaError);

  if (buscaError) {
    throw buscaError;
  }

  let proximoNumero = (ultima?.numero ?? 0) + 1;
  const maxTentativas = 20;

  for (let tentativa = 1; tentativa <= maxTentativas; tentativa++) {
    console.log(`Tentativa ${tentativa} — número: ${proximoNumero}`);

    const { data, error } = await supabase
      .from('ordens_servico')
      .insert({
        ...ordem,
        numero: proximoNumero,
      })
      .select()
      .single();

    if (!error) {
      console.log('ORDEM CADASTRADA:', data);
      return data;
    }

    // Número já existe no banco (mesmo que o SELECT não veja por RLS)
    if (error.code === '23505') {
      console.warn(`Número ${proximoNumero} já existe, tentando o próximo...`);
      proximoNumero += 1;
      continue;
    }

    console.error('ERRO NO INSERT:', error);
    throw error;
  }

  throw new Error(
    'Não foi possível gerar um número de OS disponível. Tente novamente.',
  );
},


  async atualizar(id: string, ordem: Partial<OrdemServicoInsert>): Promise<OrdemServico> {
    const { data, error } = await supabase
      .from('ordens_servico')
      .update(ordem)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async excluir(id: string): Promise<void> {
    const { error } = await supabase
      .from('ordens_servico')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};

//caio