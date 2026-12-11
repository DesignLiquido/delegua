import {
    Deceto,
    Dupla,
    Literal,
    Noneto,
    Octeto,
    Quarteto,
    Quinteto,
    Septeto,
    Sexteto,
    Trio,
    Tupla,
    TuplaN,
} from '../construtos';

/**
 * Nomes das propriedades das tuplas de tamanho fixo (`Dupla`, `Trio` etc.), na ordem dos elementos.
 */
export const mapaPropriedadesTuplas = new Map<unknown, string[]>([
    [Dupla, ['primeiro', 'segundo']],
    [Trio, ['primeiro', 'segundo', 'terceiro']],
    [Quarteto, ['primeiro', 'segundo', 'terceiro', 'quarto']],
    [Quinteto, ['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto']],
    [Sexteto, ['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto']],
    [Septeto, ['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'setimo']],
    [
        Octeto,
        ['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'setimo', 'oitavo'],
    ],
    [
        Noneto,
        [
            'primeiro',
            'segundo',
            'terceiro',
            'quarto',
            'quinto',
            'sexto',
            'setimo',
            'oitavo',
            'nono',
        ],
    ],
    [
        Deceto,
        [
            'primeiro',
            'segundo',
            'terceiro',
            'quarto',
            'quinto',
            'sexto',
            'setimo',
            'oitavo',
            'nono',
            'decimo',
        ],
    ],
]);

/**
 * Verifica se um valor, já resolvido, é uma tupla (`TuplaN` ou de tamanho fixo).
 * @param {unknown} valor O valor resolvido.
 * @returns {boolean} Verdadeiro se o valor é uma tupla.
 */
export function ehTupla(valor: unknown): valor is Tupla {
    return valor instanceof Tupla;
}

/**
 * Obtém os construtos dos elementos de uma tupla, na ordem, sem desembrulhá-los.
 * @param {Tupla} tupla A tupla.
 * @returns {unknown[]} Os elementos.
 */
export function construtosDaTupla(tupla: Tupla): unknown[] {
    if (tupla instanceof TuplaN) {
        return tupla.elementos;
    }

    const propriedades = mapaPropriedadesTuplas.get(tupla.constructor) || [];
    const tuplaComoRegistro = tupla as unknown as Record<string, unknown>;
    return propriedades.map((propriedade) => tuplaComoRegistro[propriedade]);
}

/**
 * Obtém os valores dos elementos de uma tupla, na ordem. Elementos envoltos
 * em `Literal` são desembrulhados.
 * @param {Tupla} tupla A tupla.
 * @returns {unknown[]} Os valores dos elementos.
 */
export function elementosDaTupla(tupla: Tupla): unknown[] {
    return construtosDaTupla(tupla).map((elemento) =>
        elemento instanceof Literal ? elemento.valor : elemento
    );
}

/**
 * Nomes dos elementos de uma tupla, na ordem: `t.primeiro` equivale a `t[0]`
 * (issue #1531). Valem para qualquer tupla, de tamanho fixo ou `TuplaN`.
 * Elementos depois do décimo são acessados apenas por índice.
 */
const nomesElementosTupla: string[][] = [
    ['primeiro'],
    ['segundo'],
    ['terceiro'],
    ['quarto'],
    ['quinto'],
    ['sexto'],
    ['setimo', 'sétimo'],
    ['oitavo'],
    ['nono'],
    ['decimo', 'décimo'],
];

/**
 * Obtém a posição do elemento de tupla correspondente a um nome (`primeiro` é 0).
 * @param {string} nome O nome acessado.
 * @returns {number} A posição, ou -1 se o nome não é de elemento de tupla.
 */
export function posicaoElementoNomeadoTupla(nome: string): number {
    return nomesElementosTupla.findIndex((nomes) => nomes.includes(nome));
}
