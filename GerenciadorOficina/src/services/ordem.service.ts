import { supabase } from './supabase';
import { OrdemServico, OrdemServicoInsert } from '../types/ordem.types';

export const ordemService = {
  async listar(): Promise<OrdemServico[]> {
    const { data, error } = await supabase
      .from('ordens_servico')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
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

  /*async criar(ordem: OrdemServicoInsert): Promise<OrdemServico> {
    // Busca o próximo número
    const { data: ultima } = await supabase
      .from('ordens_servico')
      .select('numero')
      .order('numero', { ascending: false })
      .limit(1)
      .single();

    const proximoNumero = (ultima?.numero || 0) + 1;

    const { data, error } = await supabase
      .from('ordens_servico')
      .insert({
        ...ordem,
        numero: proximoNumero,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },*/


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