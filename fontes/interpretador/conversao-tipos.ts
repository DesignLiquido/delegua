import { Caractere, ehUmCaractere } from './estruturas/caractere';

/**
 * Regras de compatibilidade e conversão de valores para tipos anotados,
 * compartilhadas entre variáveis com tipo explícito (`var x: inteiro`) e
 * parâmetros e retornos de funções com tipo anotado.
 */

export const tiposNumericos = ['inteiro', 'número', 'numero', 'real', 'longo'];
export const tiposLogicos = ['logico', 'lógico'];

/**
 * Tipos escalares que não admitem `nulo` sem anotação anulável (`?`) (issue #1554).
 */
export const tiposEscalaresNaoAnulaveis = [...tiposNumericos, ...tiposLogicos, 'caractere'];

/**
 * Verifica se um tipo possui sufixo de nulabilidade (`?`), como `inteiro?` (issue #1554).
 * @param {string | undefined} tipo O tipo anotado.
 * @returns {boolean} Verdadeiro se o tipo é anulável.
 */
export function ehTipoAnulavel(tipo: string | undefined): boolean {
    return tipo !== undefined && tipo.endsWith('?');
}

/**
 * Remove o sufixo `?` de um tipo anulável (`inteiro?` -> `inteiro`).
 * @param {string} tipo O tipo anotado.
 * @returns {string} O tipo base sem `?`.
 */
export function removerAnulabilidade(tipo: string | undefined): string {
    if (!tipo) {
        return '';
    }
    return tipo.endsWith('?') ? tipo.slice(0, -1) : tipo;
}

/**
 * Verifica se um tipo é um escalar não anulável (sem `?`), que não aceita `nulo` (issue #1554).
 * @param {string | undefined} tipo O tipo anotado ou inferido.
 * @returns {boolean} Verdadeiro se o tipo é um escalar não anulável.
 */
export function ehTipoEscalarNaoAnulavel(tipo: string | undefined): boolean {
    return tipo !== undefined && tiposEscalaresNaoAnulaveis.includes(tipo);
}

/**
 * Tipos cuja compatibilidade é verificada em tempo de execução para
 * parâmetros e retornos de funções.
 */
export const tiposVerificaveisEmExecucao = [...tiposNumericos, ...tiposLogicos, 'texto', 'caractere'];

/**
 * Verifica se um valor de um tipo pode ser atribuído a um destino de outro tipo.
 * Tipos numéricos são compatíveis entre si, assim como as grafias de lógico.
 * @param {string} tipoDestino O tipo anotado do destino.
 * @param {string} tipoValor O tipo do valor.
 * @returns {boolean} Verdadeiro se os tipos são compatíveis.
 */
export function tiposCompativeis(tipoDestino: string, tipoValor: string): boolean {
    const destinoBase = removerAnulabilidade(tipoDestino);
    if (destinoBase === tipoValor) return true;
    if (tiposNumericos.includes(destinoBase) && tiposNumericos.includes(tipoValor)) return true;
    if (tiposLogicos.includes(destinoBase) && tiposLogicos.includes(tipoValor)) return true;
    // Um caractere pode ser usado onde se espera um texto (issue #1537).
    if (destinoBase === 'texto' && tipoValor === 'caractere') return true;
    return false;
}

/**
 * Um texto de exatamente um caractere atribuído a um destino do tipo `caractere`
 * é convertido para `Caractere` (issue #1537). Outros valores não são alterados.
 * @param {string | undefined} tipoDestino O tipo anotado do destino.
 * @param {T} valor O valor.
 * @returns {T | Caractere} O valor, convertido se for o caso.
 */
export function textoUnicoParaCaractere<T>(tipoDestino: string | undefined, valor: T): T | Caractere {
    if (
        tipoDestino !== undefined &&
        removerAnulabilidade(tipoDestino) === 'caractere' &&
        typeof valor === 'string' &&
        ehUmCaractere(valor)
    ) {
        return new Caractere(valor);
    }

    return valor;
}

/**
 * Converte um valor para o tipo anotado (por exemplo, `1.5` para `inteiro` resulta em `1`).
 * @param {string} tipo O tipo anotado.
 * @param {any} valor O valor a ser convertido.
 * @returns {any} O valor convertido.
 */
export function converterValorParaTipo(tipo: string, valor: any): any {
    // `nulo` não deve virar o texto "null", o número 0 ou o lógico falso.
    if (valor === null || valor === undefined) {
        return valor;
    }

    const tipoBase = removerAnulabilidade(tipo);
    switch (tipoBase) {
        case 'inteiro':
            return parseInt(valor);
        case 'longo':
            if (typeof valor === 'bigint') return valor;
            if (typeof valor === 'number') return BigInt(Math.floor(valor));
            // Para textos, remove a parte decimal antes de converter.
            const textoLongo = String(valor).split('.')[0].trim();
            return BigInt(textoLongo || '0');
        case 'logico':
        case 'lógico':
            return Boolean(valor);
        case 'numero':
        case 'número':
            // Não converter objetos (ex: instâncias de classe de sobrecarga de operador)
            // para número, pois resultaria em NaN.
            if (typeof valor === 'object') {
                return valor;
            }
            return Number(valor);
        case 'texto':
            return String(valor);
        case 'caractere':
            return textoUnicoParaCaractere(tipoBase, valor);
        default:
            return valor;
    }
}

/**
 * Valor inicial de uma propriedade de classe ou variável escalar declarada sem
 * valor, de acordo com seu tipo. Aceita as grafias com e sem acento (`número`/`numero`,
 * `lógico`/`logico`). Tipos anuláveis (`inteiro?`, `lógico?` etc.) e tipos sem
 * valor inicial natural (vetores, dicionários, objetos, `qualquer`) começam como nulo.
 * @param {string} tipo O tipo anotado.
 * @returns {any} O valor inicial.
 */
export function valorPadraoParaTipo(tipo?: string): any {
    switch (tipo) {
        case 'inteiro':
        case 'número':
        case 'numero':
        case 'real':
            return 0;
        case 'longo':
            return BigInt(0);
        case 'texto':
            return '';
        case 'lógico':
        case 'logico':
            return false;
        case 'caractere':
            return new Caractere('\0');
        default:
            return null;
    }
}

/**
 * Descrição de um tipo composto anotado: vetor (`inteiro[]`, `vetor`) ou
 * dicionário (`dicionario`, `dicionario<texto, inteiro>`).
 */
export type DescricaoTipoComposto =
    | { categoria: 'vetor'; elemento: string }
    | { categoria: 'dicionário'; chave: string; valor: string };

/**
 * Decompõe um tipo anotado composto (issue #1507).
 * @param {string} tipo O tipo anotado.
 * @returns {DescricaoTipoComposto | undefined} A descrição, ou `undefined` se o tipo não é composto.
 */
export function decomporTipoComposto(tipo: string): DescricaoTipoComposto | undefined {
    const tipoSemAnulavel = removerAnulabilidade(tipo);
    if (tipoSemAnulavel.endsWith('[]')) {
        return { categoria: 'vetor', elemento: tipoSemAnulavel.slice(0, -2) };
    }

    if (tipoSemAnulavel === 'vetor') {
        return { categoria: 'vetor', elemento: 'qualquer' };
    }

    if (tipoSemAnulavel === 'dicionario' || tipoSemAnulavel === 'dicionário') {
        return { categoria: 'dicionário', chave: 'qualquer', valor: 'qualquer' };
    }

    const generico = /^dicion[aá]rio<(.*)>$/.exec(tipoSemAnulavel);
    if (generico) {
        // Separa chave e valor pela vírgula de primeiro nível, pois o tipo do
        // valor pode ser outro dicionário: `dicionario<texto, dicionario<texto, inteiro>>`.
        let profundidade = 0;
        for (let i = 0; i < generico[1].length; i++) {
            const caractere = generico[1][i];
            if (caractere === '<') profundidade++;
            else if (caractere === '>') profundidade--;
            else if (caractere === ',' && profundidade === 0) {
                return {
                    categoria: 'dicionário',
                    chave: generico[1].slice(0, i).trim(),
                    valor: generico[1].slice(i + 1).trim(),
                };
            }
        }
    }

    return undefined;
}

/**
 * Verifica se um tipo anotado é composto (vetor ou dicionário).
 * @param {string | undefined} tipo O tipo anotado.
 * @returns {boolean} Verdadeiro se o tipo é composto.
 */
export function ehTipoComposto(tipo: string | undefined): boolean {
    return tipo !== undefined && decomporTipoComposto(tipo) !== undefined;
}

function ehDicionarioEmExecucao(valor: unknown): valor is Record<string, unknown> {
    return (
        valor !== null &&
        typeof valor === 'object' &&
        !Array.isArray(valor) &&
        (valor as object).constructor === Object
    );
}

/**
 * Verifica um valor elementar (número, texto, lógico) contra um tipo elementar.
 * Tipos não elementares (classes, interfaces, funções etc.) não são verificados.
 */
function valorElementarCompativel(tipo: string, valor: unknown): boolean {
    const tipoBase = removerAnulabilidade(tipo);
    if (tiposNumericos.includes(tipoBase)) {
        return typeof valor === 'number' || typeof valor === 'bigint';
    }

    if (tiposLogicos.includes(tipoBase)) {
        return typeof valor === 'boolean';
    }

    if (tipoBase === 'texto') {
        return typeof valor === 'string' || valor instanceof Caractere;
    }

    if (tipoBase === 'caractere') {
        return valor instanceof Caractere || (typeof valor === 'string' && ehUmCaractere(valor));
    }

    return true;
}

/**
 * Chaves de dicionários são guardadas como texto: `{1: "a"}` guarda a chave "1".
 * Por isso, a chave é compatível com um tipo numérico se for um número escrito
 * como texto, e com lógico se for `verdadeiro` ou `falso`.
 */
function chaveCompativel(tipo: string, chave: string): boolean {
    if (tiposNumericos.includes(tipo)) {
        const numero = Number(chave);
        if (chave.trim() === '' || Number.isNaN(numero)) return false;
        return tipo === 'inteiro' || tipo === 'longo' ? Number.isInteger(numero) : true;
    }

    if (tiposLogicos.includes(tipo)) {
        return chave === 'verdadeiro' || chave === 'falso';
    }

    return true;
}

/**
 * Verifica se um valor é compatível com um tipo anotado, inclusive os elementos
 * de vetores e as chaves e valores de dicionários, em qualquer profundidade
 * (`inteiro[][]`, `dicionario<texto, inteiro[]>`) (issue #1507). `nulo` é aceito
 * em qualquer posição.
 * @param {string} tipo O tipo anotado.
 * @param {unknown} valor O valor.
 * @param {(valor: unknown) => unknown} resolver Resolve referências (ex.: ao montão) antes da verificação.
 * @returns {boolean} Verdadeiro se o valor é compatível.
 */
export function valorCompativelComTipo(
    tipo: string,
    valor: unknown,
    resolver: (valor: unknown) => unknown = (valorOriginal) => valorOriginal
): boolean {
    const valorResolvido = resolver(valor);
    if (tipo === 'qualquer') {
        return true;
    }
    if (valorResolvido === null || valorResolvido === undefined) {
        return !ehTipoEscalarNaoAnulavel(tipo);
    }

    const composto = decomporTipoComposto(tipo);
    if (composto === undefined) {
        return valorElementarCompativel(tipo, valorResolvido);
    }

    if (composto.categoria === 'vetor') {
        return (
            Array.isArray(valorResolvido) &&
            valorResolvido.every((elemento) =>
                valorCompativelComTipo(composto.elemento, elemento, resolver)
            )
        );
    }

    return (
        ehDicionarioEmExecucao(valorResolvido) &&
        Object.entries(valorResolvido).every(
            ([chave, valorDicionario]) =>
                chaveCompativel(composto.chave, chave) &&
                valorCompativelComTipo(composto.valor, valorDicionario, resolver)
        )
    );
}

/**
 * Descreve o tipo de um valor para mensagens de erro de tipos compostos, como
 * `texto[]`, `vetor` (elementos de tipos diferentes) ou `dicionário`.
 * @param {unknown} valor O valor.
 * @param {(valor: unknown) => unknown} resolver Resolve referências antes da descrição.
 * @returns {string} A descrição do tipo.
 */
export function descreverTipoValor(
    valor: unknown,
    resolver: (valor: unknown) => unknown = (valorOriginal) => valorOriginal
): string {
    const valorResolvido = resolver(valor);
    if (valorResolvido === null || valorResolvido === undefined) return 'nulo';

    if (Array.isArray(valorResolvido)) {
        const tiposElementos = new Set(
            valorResolvido.map((elemento) => descreverTipoValor(elemento, resolver))
        );
        return tiposElementos.size === 1 ? `${tiposElementos.values().next().value}[]` : 'vetor';
    }

    if (ehDicionarioEmExecucao(valorResolvido)) return 'dicionário';
    if (valorResolvido instanceof Caractere) return 'caractere';

    switch (typeof valorResolvido) {
        case 'number':
            return 'número';
        case 'bigint':
            return 'longo';
        case 'string':
            return 'texto';
        case 'boolean':
            return 'lógico';
        default:
            return 'objeto';
    }
}

/**
 * Procura, num vetor ou dicionário atribuído por inteiro a uma variável de tipo
 * composto, o primeiro elemento, chave ou valor incompatível, e descreve o problema
 * com as mesmas mensagens da atribuição por índice, mais a posição ou a chave
 * (issue #1532). Estruturas aninhadas são percorridas: o nome passa a ser, por
 * exemplo, `m[1]` ou `d["a"]`.
 * @param {string} nome O nome da variável, para a mensagem de erro.
 * @param {string} tipo O tipo composto declarado.
 * @param {unknown} valor O valor atribuído.
 * @param {(valor: unknown) => unknown} resolver Resolve referências antes da verificação.
 * @returns {string | undefined} A mensagem de erro, ou `undefined` se o valor não é
 * um vetor ou dicionário da categoria do tipo (nesse caso, vale a mensagem geral)
 * ou se nenhum elemento incompatível foi encontrado.
 */
export function descreverIncompatibilidadeTipoComposto(
    nome: string,
    tipo: string,
    valor: unknown,
    resolver: (valor: unknown) => unknown = (valorOriginal) => valorOriginal
): string | undefined {
    const composto = decomporTipoComposto(tipo);
    const valorResolvido = resolver(valor);
    if (composto === undefined) {
        return undefined;
    }

    const descreverElemento = (
        nomeElemento: string,
        tipoElemento: string,
        elemento: unknown,
        localizacao: string
    ): string | undefined => {
        if (valorCompativelComTipo(tipoElemento, elemento, resolver)) {
            return undefined;
        }

        // Um vetor ou dicionário aninhado do tipo esperado é percorrido, para
        // apontar o elemento incompatível lá dentro.
        const aninhado = descreverIncompatibilidadeTipoComposto(nomeElemento, tipoElemento, elemento, resolver);
        if (aninhado !== undefined) {
            return aninhado;
        }

        return (
            `Elementos de '${nome}' devem ser do tipo '${tipoElemento}', ` +
            `e não '${descreverTipoValor(elemento, resolver)}' (${localizacao}).`
        );
    };

    if (composto.categoria === 'vetor') {
        if (!Array.isArray(valorResolvido)) {
            return undefined;
        }

        for (let posicao = 0; posicao < valorResolvido.length; posicao++) {
            const mensagem = descreverElemento(
                `${nome}[${posicao}]`,
                composto.elemento,
                valorResolvido[posicao],
                `posição ${posicao}`
            );
            if (mensagem !== undefined) {
                return mensagem;
            }
        }

        return undefined;
    }

    if (!ehDicionarioEmExecucao(valorResolvido)) {
        return undefined;
    }

    for (const [chave, valorDicionario] of Object.entries(valorResolvido)) {
        if (!chaveCompativel(composto.chave, chave)) {
            return (
                `Chaves de '${nome}' devem ser do tipo '${composto.chave}', ` +
                `e não '${descreverTipoValor(chave)}' (chave "${chave}").`
            );
        }

        const mensagem = descreverElemento(
            `${nome}["${chave}"]`,
            composto.valor,
            valorDicionario,
            `chave "${chave}"`
        );
        if (mensagem !== undefined) {
            return mensagem;
        }
    }

    return undefined;
}

/**
 * Verifica a atribuição de um elemento (`v[0] = x`) ou do valor de uma chave
 * (`d["a"] = x`) em uma variável de tipo composto (issue #1507).
 * @param {string} nome O nome da variável, para a mensagem de erro.
 * @param {string} tipo O tipo composto declarado da variável.
 * @param {unknown} indice O índice ou a chave.
 * @param {unknown} valor O valor atribuído.
 * @param {(valor: unknown) => unknown} resolver Resolve referências antes da verificação.
 * @returns {string | undefined} A mensagem de erro, ou `undefined` se a atribuição é válida.
 */
export function verificarElementoTipoComposto(
    nome: string,
    tipo: string,
    indice: unknown,
    valor: unknown,
    resolver: (valor: unknown) => unknown = (valorOriginal) => valorOriginal
): string | undefined {
    const composto = decomporTipoComposto(tipo);
    if (composto === undefined) {
        return undefined;
    }

    if (composto.categoria === 'dicionário' && !chaveCompativel(composto.chave, String(indice))) {
        return `Chaves de '${nome}' devem ser do tipo '${composto.chave}', e não '${descreverTipoValor(indice)}'.`;
    }

    const tipoElemento = composto.categoria === 'vetor' ? composto.elemento : composto.valor;
    if (!valorCompativelComTipo(tipoElemento, valor, resolver)) {
        return `Elementos de '${nome}' devem ser do tipo '${tipoElemento}', e não '${descreverTipoValor(valor, resolver)}'.`;
    }

    return undefined;
}
