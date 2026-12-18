import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase';
import { OrdemServico, OrdemServicoInsert } from '../types/ordem.types';

export const ordemService = {
  /**
   * Lista ordens com GET direto + cache-bust.
   * No React Native Windows o GET do client do Supabase
   * pode devolver resposta antiga; o insert (POST) não.
   */
  async listar(): Promise<OrdemServico[]> {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      throw sessionError;
    }

    if (!session?.access_token) {
      throw new Error('Sessão não encontrada. Faça login novamente.');
    }

    // Filtro válido no PostgREST: created_at <= agora
    // - Retorna todas as OS já criadas
    // - URL muda a cada chamada → evita cache do GET no Windows
    const agora = encodeURIComponent(new Date().toISOString());

    const url =
      `${SUPABASE_URL}/rest/v1/ordens_servico` +
      `?select=*` +
      `&order=created_at.desc` +
      `&created_at=lte.${agora}`;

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

    console.log('REGISTROS RECEBIDOS (listar direto):', data?.length);

    return data || [];
  },

  async buscarPorId(id: string): Promise<OrdemServico | null> {
    const { data, error } = await supabase
      .from('ordens_servico')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async criar(ordem: OrdemServicoInsert): Promise<OrdemServico> {
    console.log('===== DIAGNÓSTICO ORDEM DE SERVIÇO =====');

    // 1. Verifica a sessão
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    const session = sessionData.session;

    console.log('Sessão existente:', !!session);
    console.log('ID do usuário:', session?.user?.id ?? 'SEM USUÁRIO');
    console.log('Erro da sessão:', sessionError?.message ?? 'Nenhum');

    if (!session) {
      throw new Error(
        'Não existe sessão autenticada no Supabase.'
      );
    }

    // 2. Busca o último número
    const { data: ultima, error: buscaError } = await supabase
      .from('ordens_servico')
      .select('numero')
      .order('numero', { ascending: false })
      .limit(1)
      .maybeSingle();

    console.log('Última ordem:', ultima);
    console.log('Erro ao buscar última ordem:', buscaError);

    if (buscaError) {
      throw buscaError;
    }

    const proximoNumero = (ultima?.numero || 0) + 1;

    // 3. Tenta cadastrar
    console.log('Tentando inserir ordem:', ordem);
    console.log('Próximo número:', proximoNumero);

    const { data, error } = await supabase
      .from('ordens_servico')
      .insert({
        ...ordem,
        numero: proximoNumero,
      })
      .select()
      .single();

    if (error) {
      console.error('ERRO NO INSERT:', error);
      throw error;
    }

    console.log('ORDEM CADASTRADA:', data);

    return data;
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