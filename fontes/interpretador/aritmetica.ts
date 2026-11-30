/**
 * Divisão inteira (`\`) e resto (`%`). As duas operações arredondam para baixo, de modo que, para
 * números inteiros, sempre vale `a == (a \ b) * b + a % b`, e o resto tem o sinal do divisor:
 * `-7 \ 2` é `-4` e `-7 % 2` é `1`.
 *
 * Se um dos operandos for `longo` (BigInt), o outro é promovido (arredondado para baixo, como nas
 * demais operações com `longo`) e o resultado é `longo`, sem perda de precisão.
 */

type Numerico = number | bigint;

const ZERO_LONGO = BigInt(0);
const UM_LONGO = BigInt(1);

function algumLongo(esquerdo: any, direito: any): boolean {
    return typeof esquerdo === 'bigint' || typeof direito === 'bigint';
}

function paraLongo(valor: any): bigint {
    return typeof valor === 'bigint' ? valor : BigInt(Math.floor(Number(valor)));
}

/** Em `longo` não existem infinito nem NaN: dividir por zero não tem resultado possível. */
export function ehDivisaoDeLongoPorZero(esquerdo: any, direito: any): boolean {
    return algumLongo(esquerdo, direito) && paraLongo(direito) === ZERO_LONGO;
}

export function divisaoInteira(esquerdo: any, direito: any): Numerico {
    if (!algumLongo(esquerdo, direito)) {
        return Math.floor(Number(esquerdo) / Number(direito));
    }

    // A divisão de BigInt trunca: com resto e sinais diferentes, o quociente está 1 acima.
    const dividendo = paraLongo(esquerdo);
    const divisor = paraLongo(direito);
    const quociente = dividendo / divisor;
    const restoTruncado = dividendo % divisor;
    return restoTruncado !== ZERO_LONGO && restoTruncado < ZERO_LONGO !== divisor < ZERO_LONGO
        ? quociente - UM_LONGO
        : quociente;
}

export function resto(esquerdo: any, direito: any): Numerico {
    if (!algumLongo(esquerdo, direito)) {
        const divisor = Number(direito);
        const restoTruncado = Number(esquerdo) % divisor;
        return restoTruncado !== 0 && restoTruncado < 0 !== divisor < 0
            ? restoTruncado + divisor
            : restoTruncado;
    }

    const divisor = paraLongo(direito);
    const restoTruncado = paraLongo(esquerdo) % divisor;
    return restoTruncado !== ZERO_LONGO && restoTruncado < ZERO_LONGO !== divisor < ZERO_LONGO
        ? restoTruncado + divisor
        : restoTruncado;
}
