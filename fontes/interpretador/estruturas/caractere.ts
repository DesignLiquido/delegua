/**
 * Valor do tipo `caractere` em tempo de execução: um único caractere, escrito
 * entre aspas simples (`'a'`) (issue #1537).
 *
 * Em operações, um caractere se comporta como um texto de uma letra:
 * `valueOf()` e `toString()` devolvem o caractere como texto, de modo que
 * concatenações e comparações do JavaScript funcionam sem conversão explícita.
 * Quem precisa do texto deve usar `caractereParaTexto()`.
 */
export class Caractere {
    readonly conteudo: string;

    constructor(valor: string) {
        this.conteudo = valor;
    }

    valueOf(): string {
        return this.conteudo;
    }

    toString(): string {
        return this.conteudo;
    }

    toJSON(): string {
        return this.conteudo;
    }
}

/**
 * Converte um `Caractere` para texto. Outros valores são devolvidos sem alteração.
 * @param {T} valor O valor.
 * @returns {T | string} O texto do caractere, ou o próprio valor.
 */
export function caractereParaTexto<T>(valor: T): T | string {
    return valor instanceof Caractere ? valor.conteudo : valor;
}

/**
 * Verifica se um texto tem exatamente um caractere. Pares substitutos
 * (como emojis) contam como um único caractere.
 * @param {string} texto O texto.
 * @returns {boolean} Se o texto tem exatamente um caractere.
 */
export function ehUmCaractere(texto: string): boolean {
    return Array.from(texto).length === 1;
}
