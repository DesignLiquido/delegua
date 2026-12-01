import { Binario } from '../construtos';
import { Declaracao } from '../declaracoes';
import { PontoParada } from '../depuracao';
import { EstadoTente, TipoEscopoExecucao } from './escopo-execucao';
import { InterpretadorInterface } from './interpretador-interface';

export type ComandoDepurador =
    | 'proximo'
    | 'adentrarEscopo'
    | 'proximoESair'
    | 'continuar'
    | 'pausar';

export interface InterpretadorComDepuracaoInterface extends InterpretadorInterface {
    operarBinario(expressao: Binario, esquerda: any, direita: any): any;
    emDeclaracaoTente: boolean;
    registrarErro(erro: any, linha: number, hashArquivo: number, ehEscopoRaiz?: boolean): void;
    comando?: ComandoDepurador;
    pontoDeParadaAtivo: boolean;
    pontosParada: PontoParada[];
    avisoPontoParadaAtivado: Function;
    finalizacaoDaExecucao: Function;
    escopoAtual: number;
    executandoChamada: boolean;
    passos: number;
    idChamadaAtual?: string;
    proximoEscopo?: TipoEscopoExecucao;
    proximoEstadoTente?: EstadoTente;

    adentrarEscopo(): Promise<any>;
    instrucaoPasso(): Promise<any>;
    instrucaoContinuarInterpretacao(): Promise<any>;
    instrucaoProximoESair(): Promise<any>;
    prepararParaDepuracao(declaracoes: Declaracao[]): void;
    obterVariavel(nome: string): any;
}
