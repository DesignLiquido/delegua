import { Literal } from './construtos/literal';
import { Tupla } from './construtos/tupla';
import { Vetor } from './construtos/vetor';
import { Caractere } from './interpretador/estruturas/caractere';
import { Classe } from './declaracoes/classe';
import { DeleguaFuncao } from './interpretador/estruturas/delegua-funcao';
import { DescritorTipoClasse } from './interpretador/estruturas/descritor-tipo-classe';
import { FuncaoPadrao } from './interpretador/estruturas/funcao-padrao';
import { DeleguaModulo } from './interpretador/estruturas/modulo';
import { ObjetoDeleguaClasse } from './interpretador/estruturas/objeto-delegua-classe';
import { Simbolo } from './lexador';

import tipoDeDadosPrimitivos from './tipos-de-dados/primitivos';
import tipoDeDadosDelegua from './tipos-de-dados/delegua';
import tiposDeSimbolos from './tipos-de-simbolos/delegua';

export type TipoInferencia =
    | 'cadeia'
    | 'caracter'
    | 'caracter[]'
    | 'caractere'
    | 'caractere[]'
    | 'dicionário'
    | 'função'
    | 'inteiro'
    | 'inteiro[]'
    | 'lógico'
    | 'lógico[]'
    | 'longo'
    | 'longo[]'
    | 'módulo'
    | 'nulo'
    | 'número'
    | 'número[]'
    | 'objeto'
    | 'qualquer'
    | 'qualquer[]'
    | 'real'
    | 'real[]'
    | 'símbolo'
    | 'texto'
    | 'texto[]'
    | 'tupla'
    | 'vazio'
    | 'vetor';

export enum TipoNativoSimbolo {
    ESCREVA = '<palavra reservada escreva ajuda="palavra reservada usada para apresentar informações">',
    LEIA = '<palavra reservada leia ajuda="palavra reservada usada para entrada de dados">',
    FUNCAO = '<palavra reservada funcao ajuda="palavra reservada usada para criar funções">',
    SE = '<palavra reservada se ajuda="palavra reservada usada para estruturas condicionais">',
    ENQUANTO = '<palavra reservada enquanto ajuda="palavra reservada usada para loops enquanto">',
    PARA = '<palavra reservada para ajuda="palavra reservada usada para loops para">',
    RETORNA = '<palavra reservada retornar ajuda="palavra reservada usada para retornar valores em funções">',
    INTEIRO = '<palavra reservada inteiro ajuda="palavra reservada usada para definir variáveis do tipo inteiro">',
    TEXTO = '<palavra reservada texto ajuda="palavra reservada usada para definir variáveis do tipo texto">',
    BOOLEANO = '<palavra reservada booleano ajuda="palavra reservada usada para definir variáveis do tipo booleano">',
    VAZIO = '<palavra reservada vazio ajuda="palavra reservada usada para definir funções que não retornam valores">',
}

function inferirVetor(vetor: Array<any>): TipoInferencia {
    // Construtos são comparados pela classe, e não por `constructor.name`,
    // que muda quando o código passa por empacotadores.
    const tiposEmVetor = new Set<unknown>(vetor.map((elemento) => {
        if (elemento === null || elemento === undefined) return 'nulo';
        return elemento.constructor;
    }));
    if (tiposEmVetor.size > 1) {
        return 'vetor';
    }

    const tipoVetor = tiposEmVetor.values().next().value;
    switch (tipoVetor) {
        case 'bigint':
            return 'longo[]';
        case 'boolean':
            return 'lógico[]';
        case 'number':
            return 'número[]';
        case 'string':
            return 'texto[]';
        case Caractere:
            return 'caractere[]';
        case 'object':
            const tiposObjetosEmVetor = new Set(vetor.map((elemento) => (elemento as any).tipo));
            if (tiposObjetosEmVetor.size > 1) {
                return 'vetor';
            }

            return `${tiposObjetosEmVetor.values().next().value}[]` as TipoInferencia;
        case Literal:
            const tiposLiterais = new Set(vetor.map((e: any) => e.tipo));
            if (tiposLiterais.size > 1) return 'vetor';
            return `${tiposLiterais.values().next().value}[]` as TipoInferencia;
        default:
            return 'vetor';
    }
}

export function inferirTipoVariavel(variavel: any): TipoInferencia | TipoNativoSimbolo {
    if (variavel === null) {
        return 'nulo';
    }

    // Qualquer tupla (`TuplaN`, `Dupla`, `Trio` etc.) tem tipo `tupla` (issue #1510).
    if (variavel instanceof Tupla) {
        return 'tupla';
    }

    // Com construtor, compara pela classe (nomes de classes não sobrevivem a
    // empacotadores); sem construtor, pelo `typeof`.
    const tipo: unknown = variavel && variavel.constructor ? variavel.constructor : typeof variavel;
    switch (tipo) {
        case String:
        case 'string':
            return 'texto';
        case Caractere:
            return 'caractere';
        case Number:
        case 'number':
            return 'número';
        case BigInt:
        case 'bigint':
            return 'longo';
        case Boolean:
        case 'boolean':
            return 'lógico';
        case 'undefined':
            return 'nulo';
        case Object:
        case 'object':
            if (variavel === null) return 'nulo';
            return 'dicionário';
        case Array:
        case Vetor:
            return inferirVetor(variavel as Array<any>);
        case DeleguaFuncao:
            return 'função';
        case DeleguaModulo:
            return 'módulo';
        case Classe:
        case DescritorTipoClasse:
        case ObjetoDeleguaClasse:
            return 'objeto';
        case Simbolo:
            const simbolo = variavel as Simbolo;
            switch (simbolo.tipo) {
                case tipoDeDadosPrimitivos.BOOLEANO:
                    return TipoNativoSimbolo.BOOLEANO;
                case tiposDeSimbolos.ENQUANTO:
                    return TipoNativoSimbolo.ENQUANTO;
                case tiposDeSimbolos.ESCREVA:
                    return TipoNativoSimbolo.ESCREVA;
                case tiposDeSimbolos.FUNCAO:
                case tiposDeSimbolos.FUNÇÃO:
                    return TipoNativoSimbolo.FUNCAO;
                case tiposDeSimbolos.LEIA:
                    return TipoNativoSimbolo.LEIA;
                case tiposDeSimbolos.PARA:
                    return TipoNativoSimbolo.PARA;
                case tiposDeSimbolos.RETORNA:
                    return TipoNativoSimbolo.RETORNA;
                case tiposDeSimbolos.SE:
                    return TipoNativoSimbolo.SE;
                case tipoDeDadosPrimitivos.TEXTO:
                    return TipoNativoSimbolo.TEXTO;
                case tipoDeDadosDelegua.VAZIO:
                    return TipoNativoSimbolo.VAZIO;
            }
        case 'function':
        case FuncaoPadrao:
            return 'função';
        case Symbol:
        case 'symbol':
            return 'símbolo';
    }
}
