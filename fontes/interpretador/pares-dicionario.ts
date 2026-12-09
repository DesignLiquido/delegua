import { Dupla, Literal, TuplaN } from '../construtos';
import { ValorLiteral } from '../construtos/literal';
import { TipoInferencia } from '../inferenciador';

/**
 * Verifica se um valor, já resolvido, é um dicionário de Delégua
 * (internamente, um objeto simples de JavaScript).
 * @param {unknown} valor O valor resolvido.
 * @returns {boolean} Verdadeiro se o valor é um dicionário.
 */
export function ehDicionario(valor: unknown): valor is Record<string, unknown> {
    return (
        valor !== null &&
        typeof valor === 'object' &&
        !Array.isArray(valor) &&
        (valor as object).constructor === Object
    );
}

/**
 * Converte um dicionário em um vetor de pares (chave, valor). Cada par é uma
 * `Dupla`, a tupla de tamanho fixo da sintaxe `[(...)]`, de modo que pode ser
 * indexada (`par[0]`). Textos são escritos entre aspas, como em `("a", 1)`.
 * @param {Record<string, unknown>} dicionario O dicionário.
 * @param {number} hashArquivo O hash do arquivo, para os construtos criados.
 * @param {number} linha A linha, para os construtos criados.
 * @returns {Dupla[]} Os pares do dicionário.
 */
export function paresDoDicionario(
    dicionario: Record<string, unknown>,
    hashArquivo: number,
    linha: number
): Dupla[] {
    const tipoElemento = (elemento: unknown): TipoInferencia =>
        typeof elemento === 'string' ? 'texto' : 'qualquer';

    return Object.entries(dicionario).map(
        ([chave, valor]) =>
            new Dupla(
                new Literal(hashArquivo, linha, chave, 'texto'),
                new Literal(hashArquivo, linha, valor as ValorLiteral, tipoElemento(valor))
            )
    );
}

/**
 * Obtém os dois primeiros elementos de um par, seja ele uma `Dupla`,
 * uma tupla (`TuplaN`) ou um vetor, para desestruturação em
 * `para cada {chave, valor} em ...`. Elementos envoltos em `Literal`
 * são desembrulhados.
 * @param {unknown} par O par.
 * @returns {[unknown, unknown]} Os dois elementos.
 */
export function elementosDoPar(par: unknown): [unknown, unknown] {
    const desembrulhar = (elemento: unknown): unknown =>
        elemento instanceof Literal ? elemento.valor : elemento;

    if (par instanceof Dupla) {
        return [desembrulhar(par.primeiro), desembrulhar(par.segundo)];
    }

    if (par instanceof TuplaN) {
        return [desembrulhar(par.elementos[0]), desembrulhar(par.elementos[1])];
    }

    if (Array.isArray(par)) {
        return [par[0], par[1]];
    }

    return [undefined, undefined];
}
