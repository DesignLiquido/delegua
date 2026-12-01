import { EspacoMemoria } from '../interpretador/espaco-memoria';
import { Declaracao, Tente } from '../declaracoes';

export type TipoEscopoExecucao = 'funcao' | 'repeticao' | 'outro';

/**
 * Como um bloco terminou: com um resultado (que pode conter uma quebra) ou com um erro.
 */
export interface SaidaBloco {
    resultado?: any;
    erro?: { valor: any };
}

/**
 * Estado de uma execução de `tente` no interpretador com depuração.
 */
export interface EstadoTente {
    declaracao: Tente;
    fase: 'tente' | 'pegue' | 'senao' | 'finalmente';
    emDeclaracaoTenteAnterior: boolean;

    // Como o `tente` terminará depois de `finalmente`.
    pendente?: SaidaBloco;
}

export interface EscopoExecucaoInterface {
    declaracoes: Declaracao[];
    declaracaoAtual: number;
    espacoMemoria: EspacoMemoria;
    finalizado: boolean;
    tipo: TipoEscopoExecucao;
    idChamada?: string;
    emLacoRepeticao: boolean;

    // Preenchido pelo interpretador com depuração, se o escopo é um dos blocos de um `tente`.
    estadoTente?: EstadoTente;
}
