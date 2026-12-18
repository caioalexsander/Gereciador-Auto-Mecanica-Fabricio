export type TipoOrdem = 'orcamento' | 'ordem_servico';
export type StatusOrdem = 'aberto' | 'finalizado';

export interface ItemServico {
  descricao: string;
  valor: number;
}

export interface OrdemServico {
  id?: string;
  numero?: number;
  tipo: TipoOrdem;
  status: StatusOrdem;
  data: string; // formato YYYY-MM-DD
  cliente_nome: string;
  cliente_endereco: string;
  cliente_numero: string;
  cliente_bairro: string;
  cliente_telefone: string;
  veiculo_modelo: string;
  veiculo_marca: string;
  veiculo_cor: string;
  veiculo_ano: string;
  veiculo_placa: string;
  veiculo_km: string;
  servicos: ItemServico[];
  valor_terceiros: number;
  valor_material: number;
  valor_mao_obra: number;
  valor_total: number;
  observacoes?: string;
  created_at?: string;
}

export type OrdemServicoInsert = Omit<OrdemServico, 'id' | 'numero' | 'created_at'>;