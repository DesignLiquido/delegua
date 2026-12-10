/**
 * Resolve o índice de uma escrita em vetor (`v[i] = x`, `v[i] += x`), com as
 * mesmas regras da leitura (issue #1502): o índice deve ser inteiro, índices
 * negativos contam a partir do fim, e só posições existentes podem ser escritas.
 * @param {number} tamanho O tamanho do vetor.
 * @param {unknown} indice O índice, já resolvido.
 * @returns {number | string} O índice normalizado, ou a mensagem de erro.
 */
export function resolverIndiceEscritaVetor(tamanho: number, indice: unknown): number | string {
    const indiceNumerico = typeof indice === 'bigint' ? Number(indice) : indice;
    if (typeof indiceNumerico !== 'number' || !Number.isInteger(indiceNumerico)) {
        return 'Somente inteiros podem ser usados para indexar um vetor.';
    }

    const indiceNormalizado = indiceNumerico < 0 ? tamanho + indiceNumerico : indiceNumerico;
    if (indiceNormalizado < 0 || indiceNormalizado >= tamanho) {
        return 'Índice do vetor fora do intervalo.';
    }

    return indiceNormalizado;
}

/**
 * Verifica um limite ou o passo de um acesso por intervalo (`v[a:b:c]`), que
 * deve ser inteiro (issue #1502).
 * @param {unknown} valor O limite ou o passo, já resolvido.
 * @returns {number | undefined} O valor como número, ou `undefined` se não é inteiro.
 */
export function inteiroDeIntervalo(valor: unknown): number | undefined {
    const valorNumerico = typeof valor === 'bigint' ? Number(valor) : valor;
    return typeof valorNumerico === 'number' && Number.isInteger(valorNumerico) ? valorNumerico : undefined;
}
