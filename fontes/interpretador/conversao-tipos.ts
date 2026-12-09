/**
 * Regras de compatibilidade e conversão de valores para tipos anotados,
 * compartilhadas entre variáveis com tipo explícito (`var x: inteiro`) e
 * parâmetros e retornos de funções com tipo anotado.
 */

export const tiposNumericos = ['inteiro', 'número', 'numero', 'real', 'longo'];
export const tiposLogicos = ['logico', 'lógico'];

/**
 * Tipos cuja compatibilidade é verificada em tempo de execução para
 * parâmetros e retornos de funções.
 */
export const tiposVerificaveisEmExecucao = [...tiposNumericos, ...tiposLogicos, 'texto'];

/**
 * Verifica se um valor de um tipo pode ser atribuído a um destino de outro tipo.
 * Tipos numéricos são compatíveis entre si, assim como as grafias de lógico.
 * @param {string} tipoDestino O tipo anotado do destino.
 * @param {string} tipoValor O tipo do valor.
 * @returns {boolean} Verdadeiro se os tipos são compatíveis.
 */
export function tiposCompativeis(tipoDestino: string, tipoValor: string): boolean {
    if (tipoDestino === tipoValor) return true;
    if (tiposNumericos.includes(tipoDestino) && tiposNumericos.includes(tipoValor)) return true;
    if (tiposLogicos.includes(tipoDestino) && tiposLogicos.includes(tipoValor)) return true;
    return false;
}

/**
 * Converte um valor para o tipo anotado (por exemplo, `1.5` para `inteiro` resulta em `1`).
 * @param {string} tipo O tipo anotado.
 * @param {any} valor O valor a ser convertido.
 * @returns {any} O valor convertido.
 */
export function converterValorParaTipo(tipo: string, valor: any): any {
    // `nulo` é um valor válido para qualquer tipo: não deve virar o texto "null",
    // o número 0 ou o lógico falso (por exemplo, quando uma função de biblioteca
    // com retorno do tipo `texto` devolve nulo para indicar falha).
    if (valor === null || valor === undefined) {
        return valor;
    }

    switch (tipo) {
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
        default:
            return valor;
    }
}
