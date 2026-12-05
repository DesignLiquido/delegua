import { FuncaoConstruto } from '../construtos';
import { Classe, FuncaoDeclaracao, PropriedadeClasse } from '../declaracoes';
import { SimboloInterface } from '../interfaces';

function simboloNativo(lexema: string): SimboloInterface {
    return {
        tipo: 'IDENTIFICADOR',
        lexema,
        literal: null,
        linha: 0,
        hashArquivo: -1,
    } as SimboloInterface;
}

function metodoNativo(
    nome: string,
    parametros: { nome: string; tipo: string }[],
    tipoRetorno: string
): FuncaoDeclaracao {
    const funcao = new FuncaoConstruto(
        -1,
        0,
        parametros.map((parametro) => ({
            abrangencia: 'padrao' as const,
            nome: simboloNativo(parametro.nome),
            tipoDado: parametro.tipo,
        })),
        [],
        tipoRetorno,
        true
    );
    return new FuncaoDeclaracao(simboloNativo(nome), funcao, tipoRetorno);
}

/**
 * Classes que o interpretador define no escopo global, sem declaração em
 * código-fonte (ver `InterpretadorBase`, `OBJETO_BASE` e `EXCECAO_BASE`).
 * São conhecidas pelo analisador semântico para que possam ser usadas como
 * superclasses e para que seus membros sejam reconhecidos.
 */
export function criarClassesNativas(): Classe[] {
    const objeto = new Classe(simboloNativo('Objeto'), [], [], []);
    objeto.estrangeira = true;

    const excecao = new Classe(
        simboloNativo('Excecao'),
        [],
        [
            metodoNativo('construtor', [{ nome: 'mensagem', tipo: 'qualquer' }], 'vazio'),
            metodoNativo('paraTexto', [], 'texto'),
        ],
        [new PropriedadeClasse(simboloNativo('mensagem'), 'qualquer')]
    );
    excecao.estrangeira = true;

    return [objeto, excecao];
}
